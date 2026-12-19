# Linux x86-64 assembly profile

[Main documentation](../../README.md) · [Binary record layout](../../docs/ABI.md)

This profile builds a static text-request executable and a separate binary stream executable. Both use Linux syscalls. The build uses Node.js, GNU Make and GNU binutils. The executables do not link libc or require a language runtime.

From the repository root run the following commands.

```sh
make native
native/x86_64/build/kala < examples/timing.json
native/x86_64/build/kala < examples/birth.xml
make verify-native
```

The first executable also accepts compact JSON or XML with `--lines`. The binary program is `native/x86_64/build/kalachakra` and reads fixed records directly. The assembly stream clears all 128 payload words when the status is nonzero. The optional `--serve` mode on the text executable binds to loopback port 8765 and uses the embedded interface. Keep it local and single-user.

During the build, Make copies shared sources into an ignored staging directory and overlays six pre-V16 modules from [overrides](overrides). Edit the originals. The bootstrap assembler in [compiler](compiler) checks the application and numerical kernel. The optimized emitter in [opt](opt) uses the reviewed pass-12 instruction sequences. It has source-specific assumptions. Run the full comparison after arithmetic, register allocation, control-flow or table changes.

The compact V16 endpoint belongs to the portable build. Its entry module and Varga-specific intrinsics differ from this assembly profile. The two builds share the text-request and binary corpus. Keep edits to the profile-specific web entry points in this directory. Other web assets are copied from the shared web directory during the build.
