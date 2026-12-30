/*
 * Clean-room MIT WireGuard Linux Netlink wrapper for Airsailer.
 *
 * Talks directly to the in-kernel Linux WireGuard module (`wireguard.ko`) via
 * standard AF_NETLINK sockets (NETLINK_ROUTE for interface create/delete and
 * NETLINK_GENERIC "wireguard" for WG_CMD_SET_DEVICE / WG_CMD_GET_DEVICE), and
 * uses OpenSSL libcrypto EVP_PKEY_X25519 for in-memory Curve25519 keygen.
 *
 * Zero external wireguard-tools dependency, zero shell execution, 100% MIT.
 */

#define _GNU_SOURCE
#include <arpa/inet.h>
#include <errno.h>
#include <linux/genetlink.h>
#include <linux/if.h>
#include <linux/netlink.h>
#include <linux/rtnetlink.h>
#include <linux/wireguard.h>
#include <netinet/in.h>
#include <stdarg.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/socket.h>
#include <unistd.h>

#include <openssl/crypto.h>
#include <openssl/evp.h>
#include <openssl/rand.h>

static _Thread_local char g_wg_err[512];
static _Thread_local char g_wg_json[65536];

static void set_err(const char *fmt, ...) {
  va_list ap;
  va_start(ap, fmt);
  vsnprintf(g_wg_err, sizeof(g_wg_err), fmt, ap);
  va_end(ap);
}

const char *avant_wg_last_error(void) {
  return g_wg_err;
}

/* --- Key Generation & Base64 Helpers --- */

static int b64_encode_32(const uint8_t raw[32], char *out, size_t out_len) {
  if (!out || out_len < 45) {
    set_err("base64 output buffer too small (need >= 45)");
    return -1;
  }
  int n = EVP_EncodeBlock((unsigned char *)out, raw, 32);
  if (n != 44) {
    set_err("EVP_EncodeBlock failed");
    return -1;
  }
  out[44] = '\0';
  return 0;
}

static const char *safe_strerror(int err, char *buf, size_t len) {
  buf[0] = '\0';
#if defined(__GLIBC__) && defined(_GNU_SOURCE)
  return strerror_r(err, buf, len);
#else
  (void)strerror_r(err, buf, len);
  return buf;
#endif
}

static ssize_t nl_recv_retry(int fd, void *buf, size_t len) {
  for (;;) {
    ssize_t n = recv(fd, buf, len, 0);
    if (n < 0 && errno == EINTR) continue;
    return n;
  }
}

static int is_all_zero_32(const uint8_t raw[32]) {
  uint8_t acc = 0;
  for (int i = 0; i < 32; i++) acc |= raw[i];
  return acc == 0;
}

static int b64_decode_32(const char *b64, uint8_t raw[32]) {
  if (!b64) {
    set_err("null base64 key");
    return -1;
  }
  size_t len = strlen(b64);
  if (len != 44 || b64[43] != '=') {
    set_err("invalid base64 WireGuard key length (expected 44 chars)");
    return -1;
  }
  for (size_t i = 0; i < 43; i++) {
    unsigned char c = (unsigned char)b64[i];
    int ok = (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '+' || c == '/';
    if (!ok) {
      set_err("invalid character in base64 WireGuard key");
      return -1;
    }
  }
  unsigned char tmp[48];
  int n = EVP_DecodeBlock(tmp, (const unsigned char *)b64, (int)len);
  if (n != 33 || tmp[32] != 0) {
    OPENSSL_cleanse(tmp, sizeof(tmp));
    set_err("non-canonical base64 WireGuard key encoding");
    return -1;
  }
  if (is_all_zero_32(tmp)) {
    OPENSSL_cleanse(tmp, sizeof(tmp));
    set_err("all-zero WireGuard key is not allowed");
    return -1;
  }
  memcpy(raw, tmp, 32);
  OPENSSL_cleanse(tmp, sizeof(tmp));
  return 0;
}

int avant_wg_generate_keypair(char *priv_b64, int64_t priv_len, char *pub_b64, int64_t pub_len) {
  g_wg_err[0] = '\0';
  if (!priv_b64 || !pub_b64 || priv_len < 45 || pub_len < 45) {
    set_err("keypair output buffers must be >= 45 bytes");
    return -1;
  }
  EVP_PKEY_CTX *pctx = EVP_PKEY_CTX_new_id(EVP_PKEY_X25519, NULL);
  if (!pctx) {
    set_err("EVP_PKEY_CTX_new_id(X25519) failed");
    return -1;
  }
  EVP_PKEY *pkey = NULL;
  if (EVP_PKEY_keygen_init(pctx) <= 0 || EVP_PKEY_keygen(pctx, &pkey) <= 0) {
    EVP_PKEY_CTX_free(pctx);
    set_err("X25519 keygen failed");
    return -1;
  }
  EVP_PKEY_CTX_free(pctx);

  uint8_t priv[32];
  uint8_t pub[32];
  size_t plen = sizeof(priv);
  size_t ulen = sizeof(pub);
  int rc = -1;
  if (EVP_PKEY_get_raw_private_key(pkey, priv, &plen) == 1 && plen == 32 &&
      EVP_PKEY_get_raw_public_key(pkey, pub, &ulen) == 1 && ulen == 32) {
    if (b64_encode_32(priv, priv_b64, (size_t)priv_len) == 0 &&
        b64_encode_32(pub, pub_b64, (size_t)pub_len) == 0) {
      rc = 0;
    }
  } else {
    set_err("failed to extract raw X25519 key bytes");
  }
  OPENSSL_cleanse(priv, sizeof(priv));
  OPENSSL_cleanse(pub, sizeof(pub));
  EVP_PKEY_free(pkey);
  return rc;
}

int avant_wg_pubkey_from_privkey(const char *priv_b64, char *pub_b64, int64_t pub_len) {
  g_wg_err[0] = '\0';
  if (!pub_b64 || pub_len < 45) {
    set_err("pub_b64 buffer must be >= 45 bytes");
    return -1;
  }
  uint8_t priv[32];
  if (b64_decode_32(priv_b64, priv) != 0) {
    return -1;
  }
  EVP_PKEY *pkey = EVP_PKEY_new_raw_private_key(EVP_PKEY_X25519, NULL, priv, 32);
  OPENSSL_cleanse(priv, sizeof(priv));
  if (!pkey) {
    set_err("EVP_PKEY_new_raw_private_key(X25519) failed");
    return -1;
  }
  uint8_t pub[32];
  size_t ulen = sizeof(pub);
  int rc = -1;
  if (EVP_PKEY_get_raw_public_key(pkey, pub, &ulen) == 1 && ulen == 32) {
    rc = b64_encode_32(pub, pub_b64, (size_t)pub_len);
  } else {
    set_err("failed to derive X25519 public key");
  }
  OPENSSL_cleanse(pub, sizeof(pub));
  EVP_PKEY_free(pkey);
  return rc;
}

int avant_wg_generate_psk(char *psk_b64, int64_t psk_len) {
  g_wg_err[0] = '\0';
  if (!psk_b64 || psk_len < 45) {
    set_err("psk_b64 buffer must be >= 45 bytes");
    return -1;
  }
  uint8_t raw[32];
  if (RAND_bytes(raw, 32) != 1) {
    set_err("RAND_bytes failed");
    return -1;
  }
  int rc = b64_encode_32(raw, psk_b64, (size_t)psk_len);
  OPENSSL_cleanse(raw, sizeof(raw));
  return rc;
}

/* --- Netlink Message Builder Helpers --- */

struct nl_buf {
  uint8_t *data;
  size_t cap;
};

static struct nlmsghdr *nl_hdr(struct nl_buf *b) {
  return (struct nlmsghdr *)b->data;
}

static int nl_put_attr(struct nl_buf *b, uint16_t type, const void *val, size_t len) {
  struct nlmsghdr *nh = nl_hdr(b);
  size_t cur = NLMSG_ALIGN(nh->nlmsg_len);
  size_t attr_len = NLA_HDRLEN + len;
  size_t aligned = NLA_ALIGN(attr_len);
  if (cur + aligned > b->cap) {
    set_err("netlink message buffer overflow");
    return -1;
  }
  struct nlattr *nla = (struct nlattr *)(b->data + cur);
  nla->nla_type = type;
  nla->nla_len = (uint16_t)attr_len;
  if (len > 0 && val) {
    memcpy((uint8_t *)nla + NLA_HDRLEN, val, len);
  }
  if (aligned > attr_len) {
    memset((uint8_t *)nla + attr_len, 0, aligned - attr_len);
  }
  nh->nlmsg_len = (uint32_t)(cur + aligned);
  return 0;
}

static struct nlattr *nl_nest_start(struct nl_buf *b, uint16_t type) {
  struct nlmsghdr *nh = nl_hdr(b);
  size_t cur = NLMSG_ALIGN(nh->nlmsg_len);
  if (cur + NLA_HDRLEN > b->cap) {
    set_err("netlink nest overflow");
    return NULL;
  }
  struct nlattr *start = (struct nlattr *)(b->data + cur);
  start->nla_type = type | NLA_F_NESTED;
  start->nla_len = NLA_HDRLEN;
  nh->nlmsg_len = (uint32_t)(cur + NLA_HDRLEN);
  return start;
}

static void nl_nest_end(struct nl_buf *b, struct nlattr *start) {
  struct nlmsghdr *nh = nl_hdr(b);
  size_t end = nh->nlmsg_len;
  size_t off = (size_t)((uint8_t *)start - b->data);
  start->nla_len = (uint16_t)(end - off);
}

static int nl_open_socket(int protocol) {
  char ebuf[128];
  int fd = socket(AF_NETLINK, SOCK_RAW | SOCK_CLOEXEC, protocol);
  if (fd < 0) {
    set_err("netlink socket(%d) failed: %s", protocol, safe_strerror(errno, ebuf, sizeof(ebuf)));
    return -1;
  }
  struct timeval tv;
  tv.tv_sec = 5;
  tv.tv_usec = 0;
  (void)setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof(tv));
  (void)setsockopt(fd, SOL_SOCKET, SO_SNDTIMEO, &tv, sizeof(tv));

  struct sockaddr_nl sa;
  memset(&sa, 0, sizeof(sa));
  sa.nl_family = AF_NETLINK;
  if (bind(fd, (struct sockaddr *)&sa, sizeof(sa)) < 0) {
    set_err("netlink bind failed: %s", safe_strerror(errno, ebuf, sizeof(ebuf)));
    close(fd);
    return -1;
  }
  return fd;
}

static int nl_send_and_ack(int fd, struct nl_buf *b, int ignore_errno) {
  char ebuf[128];
  struct sockaddr_nl dst;
  memset(&dst, 0, sizeof(dst));
  dst.nl_family = AF_NETLINK;

  struct nlmsghdr *nh = nl_hdr(b);
  if (sendto(fd, b->data, nh->nlmsg_len, 0, (struct sockaddr *)&dst, sizeof(dst)) < 0) {
    set_err("netlink sendto failed: %s", safe_strerror(errno, ebuf, sizeof(ebuf)));
    return -1;
  }

  _Alignas(4) uint8_t rbuf[4096];
  ssize_t n = nl_recv_retry(fd, rbuf, sizeof(rbuf));
  if (n < 0) {
    set_err("netlink recv failed: %s", safe_strerror(errno, ebuf, sizeof(ebuf)));
    return -1;
  }
  struct nlmsghdr *rh = (struct nlmsghdr *)rbuf;
  if (!NLMSG_OK(rh, (size_t)n)) {
    set_err("truncated netlink response");
    return -1;
  }
  if (rh->nlmsg_type == NLMSG_ERROR) {
    if (rh->nlmsg_len < NLMSG_LENGTH(sizeof(struct nlmsgerr))) {
      set_err("short netlink error message");
      return -1;
    }
    struct nlmsgerr *ne = (struct nlmsgerr *)NLMSG_DATA(rh);
    if (ne->error == 0) {
      return 0;
    }
    int err = -ne->error;
    if (ignore_errno != 0 && err == ignore_errno) {
      return 0;
    }
    set_err("netlink kernel error: %s (%d)", safe_strerror(err, ebuf, sizeof(ebuf)), err);
    return -1;
  }
  return 0;
}

static int is_valid_ifname(const char *ifname) {
  if (!ifname || ifname[0] == '\0') return 0;
  size_t len = strlen(ifname);
  if (len >= IFNAMSIZ) return 0;
  for (size_t i = 0; i < len; i++) {
    unsigned char c = (unsigned char)ifname[i];
    if (c <= 32 || c == '/' || c == ':') return 0;
  }
  return 1;
}

/* --- RTNETLINK: Create / Delete WireGuard Interface --- */

int avant_wg_create_device(const char *ifname) {
  g_wg_err[0] = '\0';
  if (!is_valid_ifname(ifname)) {
    set_err("invalid interface name");
    return -1;
  }
  _Alignas(4) uint8_t mem[1024];
  memset(mem, 0, sizeof(mem));
  struct nl_buf b = { mem, sizeof(mem) };
  struct nlmsghdr *nh = nl_hdr(&b);
  nh->nlmsg_len = NLMSG_LENGTH(sizeof(struct ifinfomsg));
  nh->nlmsg_type = RTM_NEWLINK;
  nh->nlmsg_flags = NLM_F_REQUEST | NLM_F_ACK | NLM_F_CREATE | NLM_F_EXCL;
  nh->nlmsg_seq = 1;

  struct ifinfomsg *ifi = (struct ifinfomsg *)NLMSG_DATA(nh);
  ifi->ifi_family = AF_UNSPEC;

  if (nl_put_attr(&b, IFLA_IFNAME, ifname, strlen(ifname) + 1) != 0) return -1;
  struct nlattr *li = nl_nest_start(&b, IFLA_LINKINFO);
  if (!li) return -1;
  if (nl_put_attr(&b, IFLA_INFO_KIND, "wireguard", strlen("wireguard") + 1) != 0) return -1;
  nl_nest_end(&b, li);

  int fd = nl_open_socket(NETLINK_ROUTE);
  if (fd < 0) return -1;
  int rc = nl_send_and_ack(fd, &b, EEXIST);
  close(fd);
  return rc;
}

int avant_wg_delete_device(const char *ifname) {
  g_wg_err[0] = '\0';
  if (!is_valid_ifname(ifname)) {
    set_err("invalid interface name");
    return -1;
  }
  _Alignas(4) uint8_t mem[512];
  memset(mem, 0, sizeof(mem));
  struct nl_buf b = { mem, sizeof(mem) };
  struct nlmsghdr *nh = nl_hdr(&b);
  nh->nlmsg_len = NLMSG_LENGTH(sizeof(struct ifinfomsg));
  nh->nlmsg_type = RTM_DELLINK;
  nh->nlmsg_flags = NLM_F_REQUEST | NLM_F_ACK;
  nh->nlmsg_seq = 1;

  struct ifinfomsg *ifi = (struct ifinfomsg *)NLMSG_DATA(nh);
  ifi->ifi_family = AF_UNSPEC;

  if (nl_put_attr(&b, IFLA_IFNAME, ifname, strlen(ifname) + 1) != 0) return -1;

  int fd = nl_open_socket(NETLINK_ROUTE);
  if (fd < 0) return -1;
  int rc = nl_send_and_ack(fd, &b, ENODEV);
  close(fd);
  return rc;
}

/* --- Generic Netlink: Resolve "wireguard" Family ID --- */

static int resolve_wg_genl_family(int fd) {
  char ebuf[128];
  _Alignas(4) uint8_t mem[512];
  memset(mem, 0, sizeof(mem));
  struct nl_buf b = { mem, sizeof(mem) };
  struct nlmsghdr *nh = nl_hdr(&b);
  nh->nlmsg_len = NLMSG_LENGTH(sizeof(struct genlmsghdr));
  nh->nlmsg_type = GENL_ID_CTRL;
  nh->nlmsg_flags = NLM_F_REQUEST;
  nh->nlmsg_seq = 1;

  struct genlmsghdr *gh = (struct genlmsghdr *)NLMSG_DATA(nh);
  gh->cmd = CTRL_CMD_GETFAMILY;
  gh->version = 1;

  if (nl_put_attr(&b, CTRL_ATTR_FAMILY_NAME, WG_GENL_NAME, strlen(WG_GENL_NAME) + 1) != 0) {
    return -1;
  }

  struct sockaddr_nl dst;
  memset(&dst, 0, sizeof(dst));
  dst.nl_family = AF_NETLINK;
  if (sendto(fd, b.data, nh->nlmsg_len, 0, (struct sockaddr *)&dst, sizeof(dst)) < 0) {
    set_err("genl family lookup sendto failed: %s", safe_strerror(errno, ebuf, sizeof(ebuf)));
    return -1;
  }

  _Alignas(4) uint8_t rbuf[4096];
  ssize_t n = nl_recv_retry(fd, rbuf, sizeof(rbuf));
  if (n < 0) {
    set_err("genl family lookup recv failed: %s", safe_strerror(errno, ebuf, sizeof(ebuf)));
    return -1;
  }
  struct nlmsghdr *rh = (struct nlmsghdr *)rbuf;
  if (!NLMSG_OK(rh, (size_t)n)) {
    set_err("truncated genl family response");
    return -1;
  }
  if (rh->nlmsg_type == NLMSG_ERROR) {
    if (rh->nlmsg_len < NLMSG_LENGTH(sizeof(struct nlmsgerr))) {
      set_err("short genl error response");
      return -1;
    }
    struct nlmsgerr *ne = (struct nlmsgerr *)NLMSG_DATA(rh);
    int err = -ne->error;
    set_err("wireguard kernel module not loaded or unavailable: %s (%d)", safe_strerror(err, ebuf, sizeof(ebuf)), err);
    return -1;
  }

  size_t attr_off = NLMSG_HDRLEN + GENL_HDRLEN;
  if (rh->nlmsg_len < attr_off) {
    set_err("short genl family response");
    return -1;
  }
  uint8_t *p = rbuf + attr_off;
  size_t rem = rh->nlmsg_len - attr_off;
  while (rem >= NLA_HDRLEN) {
    struct nlattr *nla = (struct nlattr *)p;
    if (nla->nla_len < NLA_HDRLEN || nla->nla_len > rem) break;
    if ((nla->nla_type & NLA_TYPE_MASK) == CTRL_ATTR_FAMILY_ID &&
        nla->nla_len >= NLA_HDRLEN + sizeof(uint16_t)) {
      uint16_t fid = 0;
      memcpy(&fid, (uint8_t *)nla + NLA_HDRLEN, sizeof(fid));
      return (int)fid;
    }
    size_t step = NLA_ALIGN(nla->nla_len);
    if (step > rem) break;
    p += step;
    rem -= step;
  }
  set_err("wireguard genl family id not found in kernel response");
  return -1;
}

/* --- WG_CMD_SET_DEVICE: Configure Device Private Key & Listen Port --- */

int avant_wg_set_device(const char *ifname, const char *priv_b64, int32_t listen_port, int32_t replace_peers) {
  g_wg_err[0] = '\0';
  if (!is_valid_ifname(ifname)) {
    set_err("invalid interface name");
    return -1;
  }
  if (listen_port < 0 || listen_port > 65535) {
    set_err("invalid listen_port %d", listen_port);
    return -1;
  }
  uint8_t priv[32];
  int has_priv = 0;
  if (priv_b64 && priv_b64[0] != '\0') {
    if (b64_decode_32(priv_b64, priv) != 0) return -1;
    has_priv = 1;
  }

  int fd = nl_open_socket(NETLINK_GENERIC);
  if (fd < 0) {
    OPENSSL_cleanse(priv, sizeof(priv));
    return -1;
  }
  int fam = resolve_wg_genl_family(fd);
  if (fam < 0) {
    OPENSSL_cleanse(priv, sizeof(priv));
    close(fd);
    return -1;
  }

  _Alignas(4) uint8_t mem[1024];
  memset(mem, 0, sizeof(mem));
  struct nl_buf b = { mem, sizeof(mem) };
  struct nlmsghdr *nh = nl_hdr(&b);
  nh->nlmsg_len = NLMSG_LENGTH(sizeof(struct genlmsghdr));
  nh->nlmsg_type = (uint16_t)fam;
  nh->nlmsg_flags = NLM_F_REQUEST | NLM_F_ACK;
  nh->nlmsg_seq = 2;

  struct genlmsghdr *gh = (struct genlmsghdr *)NLMSG_DATA(nh);
  gh->cmd = WG_CMD_SET_DEVICE;
  gh->version = WG_GENL_VERSION;

  int rc = -1;
  if (nl_put_attr(&b, WGDEVICE_A_IFNAME, ifname, strlen(ifname) + 1) == 0) {
    int ok = 1;
    if (replace_peers) {
      uint32_t flags = WGDEVICE_F_REPLACE_PEERS;
      if (nl_put_attr(&b, WGDEVICE_A_FLAGS, &flags, sizeof(flags)) != 0) ok = 0;
    }
    if (ok && has_priv) {
      if (nl_put_attr(&b, WGDEVICE_A_PRIVATE_KEY, priv, 32) != 0) ok = 0;
    }
    if (ok && listen_port > 0) {
      uint16_t lp = (uint16_t)listen_port;
      if (nl_put_attr(&b, WGDEVICE_A_LISTEN_PORT, &lp, sizeof(lp)) != 0) ok = 0;
    }
    if (ok) {
      rc = nl_send_and_ack(fd, &b, 0);
    }
  }
  OPENSSL_cleanse(priv, sizeof(priv));
  OPENSSL_cleanse(mem, sizeof(mem));
  close(fd);
  return rc;
}

/* --- WG_CMD_SET_DEVICE: Add/Update or Remove Peer --- */

static int put_allowed_ip_cidr(struct nl_buf *b, const char *cidr_raw) {
  char buf[128];
  size_t n = strlen(cidr_raw);
  if (n == 0 || n >= sizeof(buf)) {
    set_err("invalid allowed_ip CIDR '%s'", cidr_raw);
    return -1;
  }
  memcpy(buf, cidr_raw, n + 1);
  char *slash = strchr(buf, '/');
  if (!slash) {
    set_err("allowed_ip missing /prefix: '%s'", cidr_raw);
    return -1;
  }
  *slash = '\0';
  char *endp = NULL;
  long pfx = strtol(slash + 1, &endp, 10);
  if (!endp || endp == slash + 1 || *endp != '\0' || pfx < 0) {
    set_err("invalid CIDR prefix in '%s'", cidr_raw);
    return -1;
  }

  struct in_addr v4;
  struct in6_addr v6;
  uint16_t family = 0;
  uint8_t mask = (uint8_t)pfx;
  const void *addr_ptr = NULL;
  size_t addr_len = 0;

  if (inet_pton(AF_INET, buf, &v4) == 1) {
    if (pfx > 32) {
      set_err("IPv4 CIDR prefix > 32 in '%s'", cidr_raw);
      return -1;
    }
    family = AF_INET;
    addr_ptr = &v4;
    addr_len = sizeof(v4);
  } else if (inet_pton(AF_INET6, buf, &v6) == 1) {
    if (pfx > 128) {
      set_err("IPv6 CIDR prefix > 128 in '%s'", cidr_raw);
      return -1;
    }
    family = AF_INET6;
    addr_ptr = &v6;
    addr_len = sizeof(v6);
  } else {
    set_err("invalid IP in allowed_ip '%s'", cidr_raw);
    return -1;
  }

  struct nlattr *entry = nl_nest_start(b, 0);
  if (!entry) return -1;
  if (nl_put_attr(b, WGALLOWEDIP_A_FAMILY, &family, sizeof(family)) != 0 ||
      nl_put_attr(b, WGALLOWEDIP_A_IPADDR, addr_ptr, addr_len) != 0 ||
      nl_put_attr(b, WGALLOWEDIP_A_CIDR_MASK, &mask, sizeof(mask)) != 0) {
    return -1;
  }
  nl_nest_end(b, entry);
  return 0;
}

int avant_wg_set_peer(
    const char *ifname,
    const char *pub_b64,
    const char *psk_b64,
    const char *endpoint_ip,
    int32_t endpoint_port,
    const char *allowed_ips_csv,
    int32_t keepalive_sec) {
  g_wg_err[0] = '\0';
  if (!is_valid_ifname(ifname)) {
    set_err("invalid interface name");
    return -1;
  }
  if (endpoint_port < 0 || endpoint_port > 65535 || keepalive_sec < 0 || keepalive_sec > 65535) {
    set_err("invalid endpoint_port or keepalive_sec");
    return -1;
  }
  uint8_t pub[32];
  uint8_t psk[32];
  int has_psk = 0;
  if (b64_decode_32(pub_b64, pub) != 0) return -1;
  if (psk_b64 && psk_b64[0] != '\0') {
    if (b64_decode_32(psk_b64, psk) != 0) return -1;
    has_psk = 1;
  }

  int fd = nl_open_socket(NETLINK_GENERIC);
  if (fd < 0) {
    OPENSSL_cleanse(psk, sizeof(psk));
    return -1;
  }
  int fam = resolve_wg_genl_family(fd);
  if (fam < 0) {
    OPENSSL_cleanse(psk, sizeof(psk));
    close(fd);
    return -1;
  }

  _Alignas(4) uint8_t mem[8192];
  memset(mem, 0, sizeof(mem));
  struct nl_buf b = { mem, sizeof(mem) };
  struct nlmsghdr *nh = nl_hdr(&b);
  nh->nlmsg_len = NLMSG_LENGTH(sizeof(struct genlmsghdr));
  nh->nlmsg_type = (uint16_t)fam;
  nh->nlmsg_flags = NLM_F_REQUEST | NLM_F_ACK;
  nh->nlmsg_seq = 3;

  struct genlmsghdr *gh = (struct genlmsghdr *)NLMSG_DATA(nh);
  gh->cmd = WG_CMD_SET_DEVICE;
  gh->version = WG_GENL_VERSION;

  int rc = -1;
  if (nl_put_attr(&b, WGDEVICE_A_IFNAME, ifname, strlen(ifname) + 1) == 0) {
    struct nlattr *peers = nl_nest_start(&b, WGDEVICE_A_PEERS);
    struct nlattr *peer = peers ? nl_nest_start(&b, 0) : NULL;
    int ok = (peers != NULL && peer != NULL);

    uint32_t pflags = WGPEER_F_REPLACE_ALLOWEDIPS;
    if (ok && nl_put_attr(&b, WGPEER_A_PUBLIC_KEY, pub, 32) != 0) ok = 0;
    if (ok && nl_put_attr(&b, WGPEER_A_FLAGS, &pflags, sizeof(pflags)) != 0) ok = 0;
    if (ok && has_psk) {
      if (nl_put_attr(&b, WGPEER_A_PRESHARED_KEY, psk, 32) != 0) ok = 0;
    }
    if (ok && keepalive_sec > 0) {
      uint16_t ka = (uint16_t)keepalive_sec;
      if (nl_put_attr(&b, WGPEER_A_PERSISTENT_KEEPALIVE_INTERVAL, &ka, sizeof(ka)) != 0) ok = 0;
    }
    if (ok && endpoint_ip && endpoint_ip[0] != '\0' && endpoint_port > 0) {
      struct sockaddr_in sin4;
      struct sockaddr_in6 sin6;
      memset(&sin4, 0, sizeof(sin4));
      memset(&sin6, 0, sizeof(sin6));
      if (inet_pton(AF_INET, endpoint_ip, &sin4.sin_addr) == 1) {
        sin4.sin_family = AF_INET;
        sin4.sin_port = htons((uint16_t)endpoint_port);
        if (nl_put_attr(&b, WGPEER_A_ENDPOINT, &sin4, sizeof(sin4)) != 0) ok = 0;
      } else if (inet_pton(AF_INET6, endpoint_ip, &sin6.sin6_addr) == 1) {
        sin6.sin6_family = AF_INET6;
        sin6.sin6_port = htons((uint16_t)endpoint_port);
        if (nl_put_attr(&b, WGPEER_A_ENDPOINT, &sin6, sizeof(sin6)) != 0) ok = 0;
      } else {
        set_err("invalid endpoint_ip '%s'", endpoint_ip);
        ok = 0;
      }
    }
    if (ok && allowed_ips_csv && allowed_ips_csv[0] != '\0') {
      struct nlattr *aips = nl_nest_start(&b, WGPEER_A_ALLOWEDIPS);
      if (!aips) {
        ok = 0;
      } else {
        const char *p = allowed_ips_csv;
        while (*p && ok) {
          while (*p == ' ' || *p == ',') p++;
          if (!*p) break;
          const char *q = p;
          while (*q && *q != ',' && *q != ' ') q++;
          char item[128];
          size_t ilen = (size_t)(q - p);
          if (ilen == 0 || ilen >= sizeof(item)) {
            set_err("invalid allowed_ip token");
            ok = 0;
            break;
          }
          memcpy(item, p, ilen);
          item[ilen] = '\0';
          if (put_allowed_ip_cidr(&b, item) != 0) {
            ok = 0;
            break;
          }
          p = q;
        }
        nl_nest_end(&b, aips);
      }
    }
    if (ok) {
      nl_nest_end(&b, peer);
      nl_nest_end(&b, peers);
      rc = nl_send_and_ack(fd, &b, 0);
    }
  }

  OPENSSL_cleanse(psk, sizeof(psk));
  OPENSSL_cleanse(mem, sizeof(mem));
  close(fd);
  return rc;
}

int avant_wg_remove_peer(const char *ifname, const char *pub_b64) {
  g_wg_err[0] = '\0';
  if (!is_valid_ifname(ifname)) {
    set_err("invalid interface name");
    return -1;
  }
  uint8_t pub[32];
  if (b64_decode_32(pub_b64, pub) != 0) return -1;

  int fd = nl_open_socket(NETLINK_GENERIC);
  if (fd < 0) return -1;
  int fam = resolve_wg_genl_family(fd);
  if (fam < 0) {
    close(fd);
    return -1;
  }

  _Alignas(4) uint8_t mem[1024];
  memset(mem, 0, sizeof(mem));
  struct nl_buf b = { mem, sizeof(mem) };
  struct nlmsghdr *nh = nl_hdr(&b);
  nh->nlmsg_len = NLMSG_LENGTH(sizeof(struct genlmsghdr));
  nh->nlmsg_type = (uint16_t)fam;
  nh->nlmsg_flags = NLM_F_REQUEST | NLM_F_ACK;
  nh->nlmsg_seq = 4;

  struct genlmsghdr *gh = (struct genlmsghdr *)NLMSG_DATA(nh);
  gh->cmd = WG_CMD_SET_DEVICE;
  gh->version = WG_GENL_VERSION;

  int rc = -1;
  if (nl_put_attr(&b, WGDEVICE_A_IFNAME, ifname, strlen(ifname) + 1) == 0) {
    struct nlattr *peers = nl_nest_start(&b, WGDEVICE_A_PEERS);
    struct nlattr *peer = peers ? nl_nest_start(&b, 0) : NULL;
    uint32_t pflags = WGPEER_F_REMOVE_ME;
    if (peers && peer &&
        nl_put_attr(&b, WGPEER_A_PUBLIC_KEY, pub, 32) == 0 &&
        nl_put_attr(&b, WGPEER_A_FLAGS, &pflags, sizeof(pflags)) == 0) {
      nl_nest_end(&b, peer);
      nl_nest_end(&b, peers);
      rc = nl_send_and_ack(fd, &b, 0);
    }
  }
  close(fd);
  return rc;
}

/* --- WG_CMD_GET_DEVICE: Live Peer Handshake & Byte-Counter Telemetry --- */

static int append_peer_json(
    char *out,
    size_t cap,
    size_t *pos,
    int *count,
    char last_pub[48],
    const uint8_t *peer_data,
    size_t peer_len) {
  char pub_b64[48] = "";
  char ep_str[128] = "";
  int64_t handshake_sec = 0;
  uint64_t rx_bytes = 0;
  uint64_t tx_bytes = 0;

  const uint8_t *p = peer_data;
  size_t rem = peer_len;
  while (rem >= NLA_HDRLEN) {
    const struct nlattr *nla = (const struct nlattr *)p;
    if (nla->nla_len < NLA_HDRLEN || nla->nla_len > rem) break;
    uint16_t t = nla->nla_type & NLA_TYPE_MASK;
    const uint8_t *val = p + NLA_HDRLEN;
    size_t vlen = nla->nla_len - NLA_HDRLEN;
    if (t == WGPEER_A_PUBLIC_KEY && vlen == 32) {
      (void)b64_encode_32(val, pub_b64, sizeof(pub_b64));
    } else if (t == WGPEER_A_RX_BYTES && vlen == sizeof(uint64_t)) {
      memcpy(&rx_bytes, val, sizeof(rx_bytes));
    } else if (t == WGPEER_A_TX_BYTES && vlen == sizeof(uint64_t)) {
      memcpy(&tx_bytes, val, sizeof(tx_bytes));
    } else if (t == WGPEER_A_LAST_HANDSHAKE_TIME && vlen >= sizeof(int64_t)) {
      memcpy(&handshake_sec, val, sizeof(handshake_sec));
    } else if (t == WGPEER_A_ENDPOINT && vlen >= sizeof(struct sockaddr_in)) {
      const struct sockaddr *sa = (const struct sockaddr *)val;
      char ipbuf[INET6_ADDRSTRLEN] = "";
      if (sa->sa_family == AF_INET) {
        const struct sockaddr_in *s4 = (const struct sockaddr_in *)val;
        if (inet_ntop(AF_INET, &s4->sin_addr, ipbuf, sizeof(ipbuf))) {
          snprintf(ep_str, sizeof(ep_str), "%s:%u", ipbuf, (unsigned)ntohs(s4->sin_port));
        }
      } else if (sa->sa_family == AF_INET6 && vlen >= sizeof(struct sockaddr_in6)) {
        const struct sockaddr_in6 *s6 = (const struct sockaddr_in6 *)val;
        if (inet_ntop(AF_INET6, &s6->sin6_addr, ipbuf, sizeof(ipbuf))) {
          snprintf(ep_str, sizeof(ep_str), "[%s]:%u", ipbuf, (unsigned)ntohs(s6->sin6_port));
        }
      }
    }
    size_t step = NLA_ALIGN(nla->nla_len);
    if (step > rem) break;
    p += step;
    rem -= step;
  }

  if (pub_b64[0] == '\0') return 0;
  /* Skip multi-part continuation chunks for the same peer (allowed_ips overflow). */
  if (last_pub[0] != '\0' && strcmp(last_pub, pub_b64) == 0) {
    return 0;
  }
  memcpy(last_pub, pub_b64, sizeof(pub_b64));
  if (*pos + 256 >= cap) {
    set_err("WireGuard peer telemetry exceeded 64 KiB buffer");
    return -1;
  }
  int written = snprintf(
      out + *pos,
      cap - *pos,
      "%s{\"public_key\":\"%s\",\"endpoint\":\"%s\",\"last_handshake_sec\":%lld,\"rx_bytes\":%llu,\"tx_bytes\":%llu}",
      (*count > 0 ? "," : ""),
      pub_b64,
      ep_str,
      (long long)handshake_sec,
      (unsigned long long)rx_bytes,
      (unsigned long long)tx_bytes);
  if (written <= 0 || (size_t)written >= cap - *pos) {
    set_err("WireGuard peer telemetry buffer overflow");
    return -1;
  }
  *pos += (size_t)written;
  (*count)++;
  return 0;
}

const char *avant_wg_get_peers_json(const char *ifname) {
  char ebuf[128];
  g_wg_err[0] = '\0';
  g_wg_json[0] = '\0';
  if (!is_valid_ifname(ifname)) {
    set_err("invalid interface name");
    return "";
  }
  int fd = nl_open_socket(NETLINK_GENERIC);
  if (fd < 0) return "";
  int fam = resolve_wg_genl_family(fd);
  if (fam < 0) {
    close(fd);
    return "";
  }

  _Alignas(4) uint8_t mem[512];
  memset(mem, 0, sizeof(mem));
  struct nl_buf b = { mem, sizeof(mem) };
  struct nlmsghdr *nh = nl_hdr(&b);
  nh->nlmsg_len = NLMSG_LENGTH(sizeof(struct genlmsghdr));
  nh->nlmsg_type = (uint16_t)fam;
  nh->nlmsg_flags = NLM_F_REQUEST | NLM_F_DUMP;
  nh->nlmsg_seq = 5;

  struct genlmsghdr *gh = (struct genlmsghdr *)NLMSG_DATA(nh);
  gh->cmd = WG_CMD_GET_DEVICE;
  gh->version = WG_GENL_VERSION;
  if (nl_put_attr(&b, WGDEVICE_A_IFNAME, ifname, strlen(ifname) + 1) != 0) {
    close(fd);
    return "";
  }

  struct sockaddr_nl dst;
  memset(&dst, 0, sizeof(dst));
  dst.nl_family = AF_NETLINK;
  if (sendto(fd, b.data, nh->nlmsg_len, 0, (struct sockaddr *)&dst, sizeof(dst)) < 0) {
    set_err("WG_CMD_GET_DEVICE sendto failed: %s", safe_strerror(errno, ebuf, sizeof(ebuf)));
    close(fd);
    return "";
  }

  size_t pos = 0;
  int peer_count = 0;
  char last_pub[48] = "";
  g_wg_json[pos++] = '[';

  _Alignas(4) uint8_t rbuf[16384];
  int done = 0;
  while (!done) {
    ssize_t n = nl_recv_retry(fd, rbuf, sizeof(rbuf));
    if (n <= 0) {
      if (n < 0) set_err("WG_CMD_GET_DEVICE recv failed: %s", safe_strerror(errno, ebuf, sizeof(ebuf)));
      close(fd);
      return "";
    }
    struct nlmsghdr *rh = (struct nlmsghdr *)rbuf;
    size_t rlen = (size_t)n;
    for (; NLMSG_OK(rh, rlen); rh = NLMSG_NEXT(rh, rlen)) {
      if (rh->nlmsg_type == NLMSG_DONE) {
        done = 1;
        break;
      }
      if (rh->nlmsg_type == NLMSG_ERROR) {
        if (rh->nlmsg_len < NLMSG_LENGTH(sizeof(struct nlmsgerr))) {
          set_err("short WG_CMD_GET_DEVICE error message");
          close(fd);
          return "";
        }
        struct nlmsgerr *ne = (struct nlmsgerr *)NLMSG_DATA(rh);
        if (ne->error != 0) {
          set_err("WG_CMD_GET_DEVICE kernel error: %s", safe_strerror(-ne->error, ebuf, sizeof(ebuf)));
          close(fd);
          return "";
        }
        done = 1;
        break;
      }
      size_t off = NLMSG_HDRLEN + GENL_HDRLEN;
      if (rh->nlmsg_len < off) continue;
      const uint8_t *p = (const uint8_t *)rh + off;
      size_t rem = rh->nlmsg_len - off;
      while (rem >= NLA_HDRLEN) {
        const struct nlattr *nla = (const struct nlattr *)p;
        if (nla->nla_len < NLA_HDRLEN || nla->nla_len > rem) break;
        if ((nla->nla_type & NLA_TYPE_MASK) == WGDEVICE_A_PEERS) {
          const uint8_t *pp = p + NLA_HDRLEN;
          size_t prem = nla->nla_len - NLA_HDRLEN;
          while (prem >= NLA_HDRLEN) {
            const struct nlattr *pnla = (const struct nlattr *)pp;
            if (pnla->nla_len < NLA_HDRLEN || pnla->nla_len > prem) break;
            if (append_peer_json(g_wg_json, sizeof(g_wg_json) - 2, &pos, &peer_count, last_pub,
                                 pp + NLA_HDRLEN, pnla->nla_len - NLA_HDRLEN) != 0) {
              close(fd);
              return "";
            }
            size_t pstep = NLA_ALIGN(pnla->nla_len);
            if (pstep > prem) break;
            pp += pstep;
            prem -= pstep;
          }
        }
        size_t step = NLA_ALIGN(nla->nla_len);
        if (step > rem) break;
        p += step;
        rem -= step;
      }
    }
  }

  g_wg_json[pos++] = ']';
  g_wg_json[pos] = '\0';
  close(fd);
  return g_wg_json;
}

/* --- Thread-local string wrappers for zero-pointer FFI --- */

static _Thread_local char g_wg_str[128];

void avant_wg_cleanse_str(void) {
  OPENSSL_cleanse(g_wg_str, sizeof(g_wg_str));
}

const char *avant_wg_generate_keypair_str(void) {
  char priv[64], pub[64];
  if (avant_wg_generate_keypair(priv, sizeof(priv), pub, sizeof(pub)) != 0) {
    OPENSSL_cleanse(g_wg_str, sizeof(g_wg_str));
    return g_wg_str;
  }
  snprintf(g_wg_str, sizeof(g_wg_str), "%s|%s", priv, pub);
  OPENSSL_cleanse(priv, sizeof(priv));
  OPENSSL_cleanse(pub, sizeof(pub));
  return g_wg_str;
}

const char *avant_wg_pubkey_from_privkey_str(const char *priv_b64) {
  if (avant_wg_pubkey_from_privkey(priv_b64, g_wg_str, sizeof(g_wg_str)) != 0) {
    OPENSSL_cleanse(g_wg_str, sizeof(g_wg_str));
  }
  return g_wg_str;
}

const char *avant_wg_generate_psk_str(void) {
  if (avant_wg_generate_psk(g_wg_str, sizeof(g_wg_str)) != 0) {
    OPENSSL_cleanse(g_wg_str, sizeof(g_wg_str));
  }
  return g_wg_str;
}
