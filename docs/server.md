# Khagola Native Linux Server

[Project](../README.md) · [Request schemas](requests.md) · [V16/1](v16.md) · [Numeric ABI](ABI.md) · [Pages](pages.md)

The Linux service runs the same compiled Khagola application as the CLI. The [HTTP adapter](../server/main.c) uses libmicrohttpd with an epoll worker pool. The Khagola parser, calculation rules and serializers run in process through the native C11 backend. The service links libc, libm and libmicrohttpd. Node is a build and test tool. No Python, Node, JVM or WebAssembly runtime is required in the deployed container.

## Run locally

On Debian or Ubuntu install a C11 compiler, GNU Make 4.3+, Node 20+ and libmicrohttpd development headers. Run from the checkout root.

```sh
sudo apt-get install build-essential libmicrohttpd-dev
make server-test
build/khagola-server
```

Alternatively build the [container](../Dockerfile) and expose it on loopback. The image uses an unprivileged user and accepts the hosting platform's PORT.

```sh
docker build -t khagola .
docker run --rm --read-only --cap-drop ALL -p 127.0.0.1:8080:8080 khagola
```

## API v1

| Method and path | Body | Successful response |
| --- | --- | --- |
| GET /healthz | None | 200 and plain text ok |
| POST /v1/calculate | One JSON or XML document | Full engine output in the same format |
| POST /v1/vargas | Computed birth request as JSON or XML | 20 bytes of V16/1, ten ordered positions |
| POST /v1/kernel | 256 bytes, one numeric ABI record | 1,032 bytes including an 8-byte little-endian status |
| OPTIONS on a POST endpoint | None | 204 for an allowed preflight |

Use application/json, application/xml or text/xml for the documented [schema subset](requests.md). The versioned path selects the response. Both binary endpoints return application/octet-stream. A kernel record with nonzero status has no usable payload even on HTTP 200. Check the HTTP status, type and exact length first. The V16 projection encodes classification only. The interactive chart needs dates, longitudinal data and interpretation fields from the full JSON response.

From a second shell, test the service with the repository fixtures.

```sh
base=http://127.0.0.1:8080
curl -fsS "$base/healthz"
curl -fsS -H 'Content-Type: application/json' --data-binary '{"moon":30}' "$base/v1/calculate"
curl -fsS -H 'Content-Type: application/xml' --data-binary @examples/timing.xml "$base/v1/calculate"
curl -fsS -H 'Content-Type: application/json' --data-binary @examples/birth.json "$base/v1/vargas" -o chart.bin
wc -c chart.bin
od -An -tu1 chart.bin
```

Every POST must have a Content-Length between 1 and 65,535 bytes. Send uncompressed bodies. Configure a proxy to buffer requests and pass Content-Length if clients send chunked uploads. Error statuses include 400 for framing or document type mismatch, 403 for a disallowed origin, 404 for unknown paths, 405 for unsupported API methods, 411 for absent length or chunked transfer, 413 for excess size, 415 for unsupported media or compression, 422 for engine rejection and 503 for exhausted upload slots. Never decode error text as a binary packet.

## Runtime and privacy

| Environment variable | Default | Meaning |
| --- | --- | --- |
| PORT | 8080 | TCP port from 1 through 65535 |
| KH_BIND | 127.0.0.1 | IPv4 listen address. The image sets 0.0.0.0 |
| KH_WORKERS | 2 | 1–8 worker threads. Start with 1 on a fractional CPU |
| KH_ORIGIN | https://jayakumarpommala.github.io | Single browser origin. No project path or trailing slash |

Each worker owns a 2,400,000-byte engine arena and its own calculation state. The service reserves 32 upload slots, caps concurrent connections at 64 and applies a 15-second inactivity timeout. Each response is copied before the next invocation can reuse that worker's output. HTTP handling and queued replies require additional memory. Stopping with SIGTERM or SIGINT closes the daemon and reports aggregate response and rejection counts. In-flight requests may need a retry.

Birth data belongs in the POST body. The application writes no chart data to disk or logs. Upload buffers are cleared on release. Process memory may retain temporary data. Check provider logs, crash dumps and proxy policies separately. Use HTTPS at the public ingress. The native listener is HTTP only. Browsers from other origins are denied. CORS applies to the entire GitHub Pages origin, including sibling projects. Clients without an Origin can call the API. For public operation set rate and body limits at the edge, restrict direct access to the native port and add authentication at a gateway if access must be private. Never embed a secret in the static site.

## Free hosting options

- [Render](https://render.com/docs/free) provides a managed HTTPS endpoint with a free hobby plan. Use the [Blueprint](../render.yaml) on the engine branch. The service sleeps after 15 idle minutes. A restart can take about a minute. Watch workspace hours, bandwidth and build allowances.
- [Koyeb](https://www.koyeb.com/docs/reference/instances) can run the Dockerfile as a free web service. Select the free instance in Washington, D.C. or Frankfurt, set KH_WORKERS to 1, expose HTTP port 8080 and set the health path to /healthz. Idle instances scale to zero after an hour.
- [Oracle Cloud Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) offers eligible Linux VMs subject to regional capacity and idle reclamation. An AMD micro VM suits a self-managed x86-64 deployment. Install the binary and [systemd unit](../server/khagola.service) on a compatible distribution, then put a managed TLS reverse proxy in front of loopback. Maintain OS updates and a firewall.

These are optional deployments. Check current provider terms, billing settings and quotas before activation. The GitHub workflow tests the image without provisioning infrastructure or pushing an image to a registry.

## Connect Pages to a trusted backend

1. In Render create a Blueprint linked to JayaKumarPommala/khagola. Select engine/astro-kalachakra as the Blueprint branch and render.yaml as the path. Review the free plan before applying. The service configuration uses the same branch, waits for passing CI checks on subsequent pushes and probes /healthz.
2. Test the assigned HTTPS origin with the curl examples above. Check the sample response and CORS from the Pages origin. Do not send real birth details until the deployment is trusted.
3. In the repository's Actions variables set KH_API_ORIGIN to that exact HTTPS origin without a trailing slash. Rerun the entire latest Pages workflow or push a new engine revision. This value is public. No API key belongs here.
4. On Pages select **Use Linux server**. The browser sends the current chart and subsequent requests to /v1/calculate and renders the response. Choose **Use this device** or reload to return to local calculation. A failed server request does not trigger a silent retry elsewhere. The offline HTML always stays local.
5. To remove the option, clear KH_API_ORIGIN and rebuild Pages. Remove the configuration before releasing a provider hostname. Avoid reusing an origin controlled by another party.

## Verification

`make server-test` runs the native server on a temporary loopback port and compares 240 responses against the CLI across 20 concurrent batches. It also exercises boundary inputs, malformed documents, denied origins, preflight, length limits, invalid binary status and recovery. The CLI and the server share an engine, so these checks establish transport consistency. They do not independently validate the astronomical model. The Pages workflow separately tests the Docker image and uses Chrome to exercise local mode, a cross-origin Linux calculation and the return to local mode at three screen widths.
