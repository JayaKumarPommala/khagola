# Working on Astro-Kalachakra

[Project index](README.md) · [Architecture](docs/architecture.md) · [Validation](docs/verification.md)

1. Identify the owning module under src. Numbered modules compile in lexical order. Add the smallest input that exposes the rule or boundary in tests.
2. Keep operands and stack effects visible. Document units, bit order, valid ranges and the tie rule where a compact constant replaces arithmetic.
3. Rebuild with `make regenerate`. Generated C, WebAssembly, local HTML and build products stay out of source control. The frozen comparison headers under bench preserve earlier implementations.
4. Run `make test` and the relevant native and client checks. Compare changed outputs with a reasoned reference. Investigate a digest difference before updating the oracle.
5. For an optimization, report both exact and uncertain inputs, the mask, memory scope and the unit of work. Retain baseline data separately from local reruns.

## Formatting

Use UTF-8, LF and the repository EditorConfig. From the root, format only the files you changed. The Khagola formatter checks the original token stream before saving. Keep long quoted rule strings intact.

```sh
node tools/format-kha.cjs src/*.kha
clang-format -i runtime/*.c runtime/*.h
prettier --write compiler/*.cjs khagola.mjs clients/chart/*.mjs
black --line-length 100 tests/*.py
git diff --check
```

Prettier 3, clang-format and Black are development tools. The build does not install them. Preserve attribution and the reference implementation under tests/reference. Do not commit real birth data, environment files, local archives or performance logs.

## Changing the classifier

Changing an origin, division, cut or parity rule affects the protocol. Rebuild the union of cuts, verify the minimum gap and check the full packet space. Review the C specializations before changing the source fingerprint in compiler/scalar.cjs. A version change requires an explicit endpoint binding and client compatibility tests. Keep the old endpoint available while existing clients use it.
