/* Generated from src/varga.kha by khc.cjs. */
#include <stdint.h>
#if defined(__GNUC__)
#define KH_SLOW static __attribute__((noinline,unused))
#else
#define KH_SLOW static inline
#endif
static inline uint32_t kh_vxmax(uint32_t s0,uint32_t s1){
    uint32_t vmb=0;
    uint32_t vma=0;
    vmb = s1;
    vma = s0;
    s0 = vma;
    s1 = vmb;
    s0 = s0 > s1;
    if (s0) {
        s0 = vma;
    } else {
        s0 = vmb;
    }
    return s0;
}
static inline uint32_t kh_vxleft(uint32_t s0){
    uint32_t vl=0;
    uint32_t s1=0;
    uint32_t s2=0;
    vl = s0;
    s0 = vl;
    s1 = UINT32_C(252);
    s0 = s0 / s1;
    s1 = UINT32_C(252);
    s0 = s0 * s1;
    s1 = vl;
    s2 = UINT32_C(336);
    s1 = s1 / s2;
    s2 = UINT32_C(336);
    s1 = s1 * s2;
    s0 = kh_vxmax(s0,s1);
    s1 = vl;
    s2 = UINT32_C(378);
    s1 = s1 / s2;
    s2 = UINT32_C(378);
    s1 = s1 * s2;
    s0 = kh_vxmax(s0,s1);
    s1 = vl;
    s2 = UINT32_C(560);
    s1 = s1 / s2;
    s2 = UINT32_C(560);
    s1 = s1 * s2;
    s0 = kh_vxmax(s0,s1);
    s1 = vl;
    s2 = UINT32_C(630);
    s1 = s1 / s2;
    s2 = UINT32_C(630);
    s1 = s1 * s2;
    s0 = kh_vxmax(s0,s1);
    s1 = vl;
    s2 = UINT32_C(945);
    s1 = s1 / s2;
    s2 = UINT32_C(945);
    s1 = s1 * s2;
    s0 = kh_vxmax(s0,s1);
    s1 = vl;
    s2 = UINT32_C(2160);
    s1 = s1 / s2;
    s2 = UINT32_C(2160);
    s1 = s1 * s2;
    s0 = kh_vxmax(s0,s1);
    return s0;
}
static inline uint32_t kh_vxbase(uint32_t s0){
    uint32_t s1=0;
    s1 = UINT32_C(2048);
    s0 = s0 * s1;
    s1 = UINT32_C(8);
    s0 = s0 + s1;
    s1 = UINT32_C(9);
    s0 = s0 / s1;
    return s0;
}
static inline uint32_t kh_vxgrid(uint32_t s0){
    uint32_t s1=0;
    s1 = UINT32_C(2048);
    s0 = s0 * s1;
    s1 = UINT32_C(15119);
    s0 = s0 + s1;
    s1 = UINT32_C(15120);
    s0 = s0 / s1;
    return s0;
}
static inline uint32_t kh_vxknown(uint32_t s0,uint32_t s1){
    uint32_t vkl=0;
    uint32_t vks=0;
    uint32_t vkp=0;
    uint32_t s2=0;
    vkl = s1;
    vks = s0;
    s0 = vkl;
    s1 = UINT32_C(1680);
    s0 = s0 / s1;
    vkp = s0;
    s0 = vks;
    s1 = UINT32_C(9);
    s0 = s0 * s1;
    s1 = vkp;
    s0 = s0 + s1;
    s1 = vkl;
    s1 = kh_vxgrid(s1);
    s2 = vkp;
    s2 = kh_vxbase(s2);
    s1 = s1 - s2;
    s2 = UINT32_C(8);
    s1 = s1 << s2;
    s0 = s0 | s1;
    return s0;
}
static inline uint32_t kh_vxpoint(uint32_t s0){
    uint32_t vp=0;
    uint32_t s1=0;
    uint32_t s2=0;
    vp = s0;
    s0 = vp;
    s1 = UINT32_C(15120);
    s0 = s0 / s1;
    s1 = vp;
    s2 = UINT32_C(15120);
    s1 = s1 % s2;
    s1 = kh_vxleft(s1);
    s0 = kh_vxknown(s0,s1);
    return s0;
}
static inline uint32_t kh_vx30(uint32_t s0,uint32_t s1){
    uint32_t vdg=0;
    uint32_t vpar=0;
    uint32_t s2=0;
    uint32_t s3=0;
    vdg = s1;
    vpar = s0;
    s0 = vpar;
    if (s0) {
        s0 = UINT32_C(498513);
        s1 = vdg;
        s2 = UINT32_C(5);
        s1 = s1 >= s2;
        s2 = vdg;
        s3 = UINT32_C(12);
        s2 = s2 >= s3;
        s1 = s1 + s2;
        s2 = vdg;
        s3 = UINT32_C(20);
        s2 = s2 >= s3;
        s1 = s1 + s2;
        s2 = vdg;
        s3 = UINT32_C(25);
        s2 = s2 >= s3;
        s1 = s1 + s2;
    } else {
        s0 = UINT32_C(403616);
        s1 = vdg;
        s2 = UINT32_C(5);
        s1 = s1 >= s2;
        s2 = vdg;
        s3 = UINT32_C(10);
        s2 = s2 >= s3;
        s1 = s1 + s2;
        s2 = vdg;
        s3 = UINT32_C(18);
        s2 = s2 >= s3;
        s1 = s1 + s2;
        s2 = vdg;
        s3 = UINT32_C(25);
        s2 = s2 >= s3;
        s1 = s1 + s2;
    }
    s2 = UINT32_C(2);
    s1 = s1 << s2;
    s0 = s0 >> s1;
    s1 = UINT32_C(15);
    s0 = s0 & s1;
    return s0;
}
static inline uint32_t kh_vxwrap(uint32_t s0){
    uint32_t vz=0;
    uint32_t s1=0;
    uint32_t s2=0;
    vz = s0;
    s0 = vz;
    s1 = vz;
    s2 = UINT32_C(171);
    s1 = s1 * s2;
    s2 = UINT32_C(11);
    s1 = s1 >> s2;
    s2 = UINT32_C(12);
    s1 = s1 * s2;
    s0 = s0 - s1;
    return s0;
}
#if defined(__AVX2__) && defined(__x86_64__) && !defined(KH_SCALAR_ONLY)
#include "../vector.h"
#else
static inline uint64_t kh_vxexpand(uint64_t s0,uint64_t s1){
    uint64_t vt=0;
    uint64_t vsign=0;
    uint64_t ve=0;
    uint64_t vfour=0;
    uint64_t vsix=0;
    uint64_t s2=0;
    uint64_t s3=0;
    vt = s1;
    vsign = s0;
    s0 = vsign;
    s1 = UINT64_C(1);
    s0 = s0 & s1;
    ve = s0;
    s0 = vsign;
    s1 = UINT64_C(3);
    s0 = s0 % s1;
    s1 = UINT64_C(4);
    s0 = s0 * s1;
    vfour = s0;
    s0 = vsign;
    s1 = ve;
    s2 = UINT64_C(6);
    s1 = s1 * s2;
    s0 = s0 + s1;
    vsix = s0;
    s0 = vsign;
    s1 = UINT64_C(3);
    s2 = vt;
    s3 = UINT64_C(10);
    s2 = s2 >> s3;
    s3 = ve;
    s3 = !s3;
    s2 = s2 + s3;
    s3 = UINT64_C(1);
    s2 = s2 & s3;
    s1 = s1 + s2;
    s2 = UINT64_C(4);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vsign;
    s2 = vt;
    s3 = UINT64_C(3);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s3 = UINT64_C(4);
    s2 = s2 * s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(8);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vsign;
    s2 = vt;
    s3 = UINT64_C(9);
    s2 = s2 >> s3;
    s3 = UINT64_C(3);
    s2 = s2 * s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(12);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vsix;
    s2 = vt;
    s3 = UINT64_C(7);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(16);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vsign;
    s2 = UINT64_C(9);
    s1 = s1 * s2;
    s2 = vt;
    s3 = UINT64_C(9);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(20);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vsign;
    s2 = ve;
    s3 = UINT64_C(8);
    s2 = s2 * s3;
    s1 = s1 + s2;
    s2 = vt;
    s3 = UINT64_C(10);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(24);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vsign;
    s2 = vt;
    s3 = UINT64_C(12);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(28);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vfour;
    s2 = vt;
    s3 = UINT64_C(7);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(32);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vsign;
    s2 = UINT64_C(8);
    s1 = s1 * s2;
    s2 = vt;
    s3 = UINT64_C(20);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(36);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = UINT64_C(4);
    s2 = ve;
    s1 = s1 - s2;
    s2 = vt;
    s3 = UINT64_C(24);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(40);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vsign;
    s2 = UINT64_C(3);
    s1 = s1 & s2;
    s2 = UINT64_C(3);
    s1 = s1 * s2;
    s2 = vt;
    s3 = UINT64_C(27);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(44);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = ve;
    s2 = vt;
    s3 = UINT64_C(30);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = kh_vx30(s1,s2);
    s2 = UINT64_C(48);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = ve;
    s2 = UINT64_C(6);
    s1 = s1 * s2;
    s2 = vt;
    s3 = UINT64_C(40);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(52);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vfour;
    s2 = vt;
    s3 = UINT64_C(45);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(56);
    s1 = s1 << s2;
    s0 = s0 | s1;
    s1 = vsign;
    s2 = vt;
    s3 = UINT64_C(60);
    s2 = s2 * s3;
    s3 = UINT64_C(11);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s1 = kh_vxwrap(s1);
    s2 = UINT64_C(60);
    s1 = s1 << s2;
    s0 = s0 | s1;
    return s0;
}
#endif
static inline uint64_t kh_vxdecodepoint(uint64_t s0){
    uint64_t vw=0;
    uint64_t vq=0;
    uint64_t s1=0;
    uint64_t s2=0;
    uint64_t s3=0;
    vw = s0;
    s0 = vw;
    s1 = UINT64_C(255);
    s0 = s0 & s1;
    vq = s0;
    s0 = vq;
    s1 = UINT64_C(9);
    s0 = s0 / s1;
    s1 = vq;
    s2 = UINT64_C(9);
    s1 = s1 % s2;
    s1 = kh_vxbase(s1);
    s2 = vw;
    s3 = UINT64_C(8);
    s2 = s2 >> s3;
    s1 = s1 + s2;
    s0 = kh_vxexpand(s0,s1);
    return s0;
}
static inline uint64_t kh_vxfromnano(uint64_t s0){
    uint64_t s1=0;
    s1 = UINT64_C(504);
    s0 = s0 * s1;
    s1 = UINT64_C(1000000000);
    s0 = s0 / s1;
    s0 = kh_vxpoint(s0);
    s0 = kh_vxdecodepoint(s0);
    return s0;
}
static inline uint32_t kh_vxid(uint32_t s0){
    uint32_t va=0;
    uint32_t s1=0;
    va = s0;
    s0 = va;
    s1 = UINT32_C(252);
    s0 = s0 % s1;
    s0 = !s0;
    if (s0) {
        s0 = va;
        s1 = UINT32_C(252);
        s0 = s0 / s1;
    } else {
        s0 = va;
        s1 = UINT32_C(336);
        s0 = s0 % s1;
        s0 = !s0;
        if (s0) {
            s0 = va;
            s1 = UINT32_C(336);
            s0 = s0 / s1;
            s1 = UINT32_C(2);
            s0 = s0 * s1;
            s1 = UINT32_C(3);
            s0 = s0 / s1;
            s1 = UINT32_C(60);
            s0 = s0 + s1;
        } else {
            s0 = va;
            s1 = UINT32_C(378);
            s0 = s0 % s1;
            s0 = !s0;
            if (s0) {
                s0 = va;
                s1 = UINT32_C(756);
                s0 = s0 / s1;
                s1 = UINT32_C(90);
                s0 = s0 + s1;
            } else {
                s0 = va;
                s1 = UINT32_C(560);
                s0 = s0 % s1;
                s0 = !s0;
                if (s0) {
                    s0 = va;
                    s1 = UINT32_C(560);
                    s0 = s0 / s1;
                    s1 = UINT32_C(2);
                    s0 = s0 * s1;
                    s1 = UINT32_C(3);
                    s0 = s0 / s1;
                    s1 = UINT32_C(110);
                    s0 = s0 + s1;
                } else {
                    s0 = va;
                    s1 = UINT32_C(630);
                    s0 = s0 % s1;
                    s0 = !s0;
                    if (s0) {
                        s0 = va;
                        s1 = UINT32_C(1890);
                        s0 = s0 / s1;
                        s1 = UINT32_C(128);
                        s0 = s0 + s1;
                    } else {
                        s0 = va;
                        s1 = UINT32_C(945);
                        s0 = s0 % s1;
                        s0 = !s0;
                        if (s0) {
                            s0 = va;
                            s1 = UINT32_C(1890);
                            s0 = s0 / s1;
                            s1 = UINT32_C(136);
                            s0 = s0 + s1;
                        } else {
                            s0 = va;
                            s1 = UINT32_C(2160);
                            s0 = s0 / s1;
                            s1 = UINT32_C(143);
                            s0 = s0 + s1;
                        }
                    }
                }
            }
        }
    }
    return s0;
}
static inline uint32_t kh_vxinv(uint32_t s0){
    uint32_t vb=0;
    uint32_t vbi=0;
    uint32_t s1=0;
    uint32_t s2=0;
    vb = s0;
    s0 = vb;
    s1 = UINT32_C(60);
    s0 = s0 < s1;
    if (s0) {
        s0 = vb;
        s1 = UINT32_C(252);
        s0 = s0 * s1;
    } else {
        s0 = vb;
        s1 = UINT32_C(90);
        s0 = s0 < s1;
        if (s0) {
            s0 = vb;
            s1 = UINT32_C(60);
            s0 = s0 - s1;
            s1 = UINT32_C(3);
            s0 = s0 * s1;
            s1 = UINT32_C(2);
            s0 = s0 / s1;
            s1 = UINT32_C(1);
            s0 = s0 + s1;
            s1 = UINT32_C(336);
            s0 = s0 * s1;
        } else {
            s0 = vb;
            s1 = UINT32_C(110);
            s0 = s0 < s1;
            if (s0) {
                s0 = vb;
                s1 = UINT32_C(90);
                s0 = s0 - s1;
                s1 = UINT32_C(2);
                s0 = s0 * s1;
                s1 = UINT32_C(1);
                s0 = s0 + s1;
                s1 = UINT32_C(378);
                s0 = s0 * s1;
            } else {
                s0 = vb;
                s1 = UINT32_C(128);
                s0 = s0 < s1;
                if (s0) {
                    s0 = vb;
                    s1 = UINT32_C(110);
                    s0 = s0 - s1;
                    s1 = UINT32_C(3);
                    s0 = s0 * s1;
                    s1 = UINT32_C(2);
                    s0 = s0 / s1;
                    s1 = UINT32_C(1);
                    s0 = s0 + s1;
                    s1 = UINT32_C(560);
                    s0 = s0 * s1;
                } else {
                    s0 = vb;
                    s1 = UINT32_C(136);
                    s0 = s0 < s1;
                    if (s0) {
                        s0 = vb;
                        s1 = UINT32_C(128);
                        s0 = s0 - s1;
                        vbi = s0;
                        s0 = vbi;
                        s1 = UINT32_C(2);
                        s0 = s0 / s1;
                        s1 = UINT32_C(6);
                        s0 = s0 * s1;
                        s1 = UINT32_C(1);
                        s0 = s0 + s1;
                        s1 = vbi;
                        s2 = UINT32_C(1);
                        s1 = s1 & s2;
                        s2 = UINT32_C(4);
                        s1 = s1 * s2;
                        s0 = s0 + s1;
                        s1 = UINT32_C(630);
                        s0 = s0 * s1;
                    } else {
                        s0 = vb;
                        s1 = UINT32_C(144);
                        s0 = s0 < s1;
                        if (s0) {
                            s0 = vb;
                            s1 = UINT32_C(136);
                            s0 = s0 - s1;
                            s1 = UINT32_C(2);
                            s0 = s0 * s1;
                            s1 = UINT32_C(1);
                            s0 = s0 + s1;
                            s1 = UINT32_C(945);
                            s0 = s0 * s1;
                        } else {
                            s0 = vb;
                            s1 = UINT32_C(143);
                            s0 = s0 - s1;
                            s1 = UINT32_C(2160);
                            s0 = s0 * s1;
                        }
                    }
                }
            }
        }
    }
    return s0;
}
static inline uint64_t kh_vxdivisor(uint64_t s0){
    uint64_t vdi=0;
    uint64_t s1=0;
    uint64_t s2=0;
    vdi = s0;
    s0 = vdi;
    s1 = UINT64_C(8);
    s0 = s0 < s1;
    if (s0) {
        s0 = UINT64_C(53473535078529);
    } else {
        s0 = UINT64_C(267018627286288);
    }
    s1 = vdi;
    s2 = UINT64_C(7);
    s1 = s1 & s2;
    s2 = UINT64_C(6);
    s1 = s1 * s2;
    s0 = s0 >> s1;
    s1 = UINT64_C(63);
    s0 = s0 & s1;
    return s0;
}
static inline uint32_t kh_vxcut(uint32_t s0,uint32_t s1){
    uint32_t vci=0;
    uint32_t vca=0;
    uint32_t vlocal=0;
    uint32_t vo=0;
    uint32_t vodd=0;
    uint32_t vdegree=0;
    uint32_t vwidth=0;
    uint32_t vnext=0;
    uint32_t s2=0;
    uint32_t s3=0;
    uint32_t s4=0;
    vci = s1;
    vca = s0;
    s0 = vca;
    s1 = UINT32_C(15120);
    s0 = s0 % s1;
    vlocal = s0;
    s0 = vca;
    s1 = vlocal;
    s0 = s0 - s1;
    vo = s0;
    s0 = vca;
    s1 = UINT32_C(15120);
    s0 = s0 / s1;
    s1 = UINT32_C(1);
    s0 = s0 & s1;
    vodd = s0;
    s0 = vci;
    s1 = UINT32_C(12);
    s0 = s0 == s1;
    if (s0) {
        s0 = vlocal;
        s1 = UINT32_C(504);
        s0 = s0 / s1;
        vdegree = s0;
        s0 = vodd;
        if (s0) {
            s0 = vdegree;
            s1 = UINT32_C(5);
            s0 = s0 < s1;
            if (s0) {
                s0 = UINT32_C(5);
            } else {
                s0 = vdegree;
                s1 = UINT32_C(12);
                s0 = s0 < s1;
                if (s0) {
                    s0 = UINT32_C(12);
                } else {
                    s0 = vdegree;
                    s1 = UINT32_C(20);
                    s0 = s0 < s1;
                    if (s0) {
                        s0 = UINT32_C(20);
                    } else {
                        s0 = vdegree;
                        s1 = UINT32_C(25);
                        s0 = s0 < s1;
                        if (s0) {
                            s0 = UINT32_C(25);
                        } else {
                            s0 = UINT32_C(30);
                        }
                    }
                }
            }
        } else {
            s0 = vdegree;
            s1 = UINT32_C(5);
            s0 = s0 < s1;
            if (s0) {
                s0 = UINT32_C(5);
            } else {
                s0 = vdegree;
                s1 = UINT32_C(10);
                s0 = s0 < s1;
                if (s0) {
                    s0 = UINT32_C(10);
                } else {
                    s0 = vdegree;
                    s1 = UINT32_C(18);
                    s0 = s0 < s1;
                    if (s0) {
                        s0 = UINT32_C(18);
                    } else {
                        s0 = vdegree;
                        s1 = UINT32_C(25);
                        s0 = s0 < s1;
                        if (s0) {
                            s0 = UINT32_C(25);
                        } else {
                            s0 = UINT32_C(30);
                        }
                    }
                }
            }
        }
        s1 = UINT32_C(504);
        s0 = s0 * s1;
        s1 = vo;
        s0 = s0 + s1;
    } else {
        s0 = UINT32_C(15120);
        s1 = vci;
        s1 = kh_vxdivisor(s1);
        s0 = s0 / s1;
        vwidth = s0;
        s0 = vlocal;
        s1 = vwidth;
        s0 = s0 / s1;
        s1 = UINT32_C(1);
        s0 = s0 + s1;
        s1 = vwidth;
        s0 = s0 * s1;
        vnext = s0;
        s0 = vnext;
        s1 = UINT32_C(15120);
        s0 = s0 == s1;
        if (s0) {
            s0 = vci;
            s1 = UINT32_C(1);
            s0 = s0 == s1;
            s1 = vodd;
            s1 = !s1;
            s2 = vci;
            s3 = UINT32_C(6);
            s2 = s2 == s3;
            s3 = vci;
            s4 = UINT32_C(10);
            s3 = s3 == s4;
            s2 = s2 | s3;
            s1 = s1 & s2;
            s0 = s0 | s1;
            if (s0) {
                s0 = vnext;
                s1 = vwidth;
                s0 = s0 + s1;
                vnext = s0;
            }
        }
        s0 = vo;
        s1 = vnext;
        s0 = s0 + s1;
    }
    return s0;
}
KH_SLOW uint32_t kh_vxarc(uint32_t s0,uint32_t s1){
    uint32_t vr=0;
    uint32_t vlower=0;
    uint32_t vss=0;
    uint32_t vstart=0;
    uint32_t vwi=0;
    uint32_t vlatest=0;
    uint32_t vwhich=0;
    uint32_t vmiss=0;
    uint32_t vcut=0;
    uint32_t vtag=0;
    uint32_t s2=0;
    vr = s1;
    vlower = s0;
    s0 = vr;
    s1 = vlower;
    s0 = s0 == s1;
    if (s0) {
        s0 = vlower;
        s0 = kh_vxpoint(s0);
    } else {
        s0 = vr;
        s1 = vlower;
        s0 = s0 - s1;
        s1 = UINT32_C(15120);
        s0 = s0 >= s1;
        if (s0) {
            s0 = UINT32_C(108);
        } else {
            s0 = vlower;
            s1 = UINT32_C(15120);
            s0 = s0 / s1;
            vss = s0;
            s0 = vlower;
            s1 = UINT32_C(15120);
            s0 = s0 % s1;
            s0 = kh_vxleft(s0);
            vstart = s0;
            s0 = vr;
            s1 = UINT32_C(15120);
            s0 = s0 / s1;
            s1 = vss;
            s0 = s0 == s1;
            s1 = vr;
            s2 = UINT32_C(15120);
            s1 = s1 % s2;
            s1 = kh_vxleft(s1);
            s2 = vstart;
            s1 = s1 == s2;
            s0 = s0 & s1;
            if (s0) {
                s0 = vss;
                s1 = vstart;
                s0 = kh_vxknown(s0,s1);
            } else {
                s0 = UINT32_C(0);
                vwi = s0;
                s0 = UINT32_C(0);
                vlatest = s0;
                s0 = UINT32_C(0);
                vwhich = s0;
                s0 = UINT32_C(0);
                vmiss = s0;
                for (;;) {
                    s0 = vwi;
                    s1 = UINT32_C(16);
                    s0 = s0 < s1;
                    if (!s0) break;
                    s0 = vlower;
                    s1 = vwi;
                    s0 = kh_vxcut(s0,s1);
                    vcut = s0;
                    s0 = vcut;
                    s1 = vr;
                    s0 = s0 <= s1;
                    if (s0) {
                        s0 = vmiss;
                        s1 = UINT32_C(1);
                        s0 = s0 + s1;
                        vmiss = s0;
                        s0 = vcut;
                        s1 = vlatest;
                        s0 = s0 > s1;
                        if (s0) {
                            s0 = vcut;
                            vlatest = s0;
                            s0 = vwi;
                            vwhich = s0;
                        }
                    }
                    s0 = vwi;
                    s1 = UINT32_C(1);
                    s0 = s0 + s1;
                    vwi = s0;
                }
                s0 = vmiss;
                s1 = UINT32_C(16);
                s0 = s0 == s1;
                if (s0) {
                    s0 = UINT32_C(108);
                } else {
                    s0 = vss;
                    s1 = UINT32_C(150);
                    s0 = s0 * s1;
                    s1 = vstart;
                    s1 = kh_vxid(s1);
                    s0 = s0 + s1;
                    s1 = UINT32_C(4);
                    s0 = s0 << s1;
                    s1 = vwhich;
                    s0 = s0 | s1;
                    vtag = s0;
                    s0 = vtag;
                    s1 = UINT32_C(127);
                    s0 = s0 & s1;
                    s1 = UINT32_C(128);
                    s0 = s0 | s1;
                    s1 = vtag;
                    s2 = UINT32_C(7);
                    s1 = s1 >> s2;
                    s2 = UINT32_C(8);
                    s1 = s1 << s2;
                    s0 = s0 | s1;
                }
            }
        }
    }
    return s0;
}
KH_SLOW uint64_t kh_vxpartial(uint64_t s0){
    uint64_t vcode=0;
    uint64_t vtag2=0;
    uint64_t vid=0;
    uint64_t vsgn=0;
    uint64_t vboundary=0;
    uint64_t vfrom=0;
    uint64_t vstop=0;
    uint64_t vi2=0;
    uint64_t vunknown=0;
    uint64_t s1=0;
    uint64_t s2=0;
    uint64_t s3=0;
    vcode = s0;
    s0 = vcode;
    s1 = UINT64_C(127);
    s0 = s0 & s1;
    s1 = vcode;
    s2 = UINT64_C(8);
    s1 = s1 >> s2;
    s2 = UINT64_C(7);
    s1 = s1 << s2;
    s0 = s0 | s1;
    vtag2 = s0;
    s0 = vtag2;
    s1 = UINT64_C(4);
    s0 = s0 >> s1;
    vid = s0;
    s0 = vid;
    s1 = UINT64_C(150);
    s0 = s0 / s1;
    vsgn = s0;
    s0 = vid;
    s1 = UINT64_C(150);
    s0 = s0 % s1;
    s0 = kh_vxinv(s0);
    vboundary = s0;
    s0 = vsgn;
    s1 = UINT64_C(15120);
    s0 = s0 * s1;
    s1 = vboundary;
    s0 = s0 + s1;
    vfrom = s0;
    s0 = vfrom;
    s1 = vtag2;
    s2 = UINT64_C(15);
    s1 = s1 & s2;
    s0 = kh_vxcut(s0,s1);
    vstop = s0;
    s0 = UINT64_C(0);
    vi2 = s0;
    s0 = UINT64_C(0);
    vunknown = s0;
    for (;;) {
        s0 = vi2;
        s1 = UINT64_C(16);
        s0 = s0 < s1;
        if (!s0) break;
        s0 = vfrom;
        s1 = vi2;
        s0 = kh_vxcut(s0,s1);
        s1 = vstop;
        s0 = s0 <= s1;
        if (s0) {
            s0 = vunknown;
            s1 = UINT64_C(15);
            s2 = vi2;
            s3 = UINT64_C(4);
            s2 = s2 * s3;
            s1 = s1 << s2;
            s0 = s0 | s1;
            vunknown = s0;
        }
        s0 = vi2;
        s1 = UINT64_C(1);
        s0 = s0 + s1;
        vi2 = s0;
    }
    s0 = vsgn;
    s1 = vboundary;
    s1 = kh_vxgrid(s1);
    s0 = kh_vxexpand(s0,s1);
    s1 = vunknown;
    s0 = s0 | s1;
    return s0;
}
static inline uint64_t kh_vxdecode(uint64_t s0){
    uint64_t vword=0;
    uint64_t s1=0;
    vword = s0;
    s0 = vword;
    s1 = UINT64_C(255);
    s0 = s0 & s1;
    s1 = UINT64_C(108);
    s0 = s0 < s1;
    if (s0) {
        s0 = vword;
        s0 = kh_vxdecodepoint(s0);
    } else {
        s0 = vword;
        s1 = UINT64_C(128);
        s0 = s0 & s1;
        if (s0) {
            s0 = vword;
            s0 = kh_vxpartial(s0);
        } else {
            s0 = UINT64_C(0);
            s1 = UINT64_C(1);
            s0 = s0 - s1;
        }
    }
    return s0;
}
static inline uint32_t kh_vxvalid(uint32_t s0){
    uint32_t vraw=0;
    uint32_t vfirst=0;
    uint32_t vcoord=0;
    uint32_t vnum=0;
    uint32_t vu=0;
    uint32_t vpos=0;
    uint32_t s1=0;
    uint32_t s2=0;
    uint32_t s3=0;
    vraw = s0;
    s0 = vraw;
    s1 = UINT32_C(255);
    s0 = s0 & s1;
    vfirst = s0;
    s0 = vraw;
    s1 = UINT32_C(65535);
    s0 = s0 > s1;
    if (s0) {
        s0 = UINT32_C(0);
    } else {
        s0 = vfirst;
        s1 = UINT32_C(108);
        s0 = s0 < s1;
        if (s0) {
            s0 = vfirst;
            s1 = UINT32_C(9);
            s0 = s0 % s1;
            s0 = kh_vxbase(s0);
            s1 = vraw;
            s2 = UINT32_C(8);
            s1 = s1 >> s2;
            s0 = s0 + s1;
            vcoord = s0;
            s0 = vcoord;
            s1 = UINT32_C(2048);
            s0 = s0 < s1;
            if (s0) {
                s0 = vfirst;
                s1 = UINT32_C(9);
                s0 = s0 / s1;
                s1 = UINT32_C(15120);
                s0 = s0 * s1;
                s1 = vcoord;
                s2 = UINT32_C(15120);
                s1 = s1 * s2;
                s2 = UINT32_C(11);
                s1 = s1 >> s2;
                s0 = s0 + s1;
                s0 = kh_vxpoint(s0);
                s1 = vraw;
                s0 = s0 == s1;
            } else {
                s0 = UINT32_C(0);
            }
        } else {
            s0 = vfirst;
            s1 = UINT32_C(128);
            s0 = s0 < s1;
            if (s0) {
                s0 = vraw;
                s1 = UINT32_C(111);
                s0 = s0 <= s1;
            } else {
                s0 = vraw;
                s1 = UINT32_C(127);
                s0 = s0 & s1;
                s1 = vraw;
                s2 = UINT32_C(8);
                s1 = s1 >> s2;
                s2 = UINT32_C(7);
                s1 = s1 << s2;
                s0 = s0 | s1;
                vnum = s0;
                s0 = vnum;
                s1 = UINT32_C(4);
                s0 = s0 >> s1;
                vu = s0;
                s0 = vu;
                s1 = UINT32_C(1800);
                s0 = s0 < s1;
                if (s0) {
                    s0 = vu;
                    s1 = UINT32_C(150);
                    s0 = s0 / s1;
                    s1 = UINT32_C(15120);
                    s0 = s0 * s1;
                    s1 = vu;
                    s2 = UINT32_C(150);
                    s1 = s1 % s2;
                    s1 = kh_vxinv(s1);
                    s0 = s0 + s1;
                    vpos = s0;
                    s0 = vpos;
                    s1 = vpos;
                    s2 = vnum;
                    s3 = UINT32_C(15);
                    s2 = s2 & s3;
                    s1 = kh_vxcut(s1,s2);
                    s0 = kh_vxarc(s0,s1);
                    s1 = vraw;
                    s0 = s0 == s1;
                } else {
                    s0 = UINT32_C(0);
                }
            }
        }
    }
    return s0;
}
#undef KH_SLOW
