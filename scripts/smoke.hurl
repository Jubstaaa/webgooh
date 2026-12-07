GET {{base}}/api/health
HTTP 200
[Asserts]
body contains "\"status\":\"ok\""

GET {{base}}/
HTTP 200
[Asserts]
header "Content-Security-Policy" exists
body contains "<title>Webgooh — Web Yazılım"

GET {{base}}/blog
HTTP 200
[Asserts]
body contains "<title>Blog — Webgooh"

GET {{base}}/hizmetlerimiz
HTTP 200
[Asserts]
body contains "<title>Hizmetler — Webgooh"

GET {{base}}/referanslar
HTTP 200
[Asserts]
body contains "<title>Referanslar — Webgooh"

GET {{base}}/hakkimizda
HTTP 200
[Asserts]
body contains "<title>Hakkımızda — Webgooh"

GET {{base}}/iletisim
HTTP 200
[Asserts]
body contains "name=\"email\""

GET {{base}}/sitemap.xml
HTTP 200
[Asserts]
body contains "<urlset"

GET {{base}}/rss.xml
HTTP 200
[Asserts]
body contains "<rss"

GET {{base}}/robots.txt
HTTP 200

GET {{base}}/admin
HTTP 200

GET {{base}}/blog/smoke-test-missing-post
HTTP 404

GET {{base}}/hizmetlerimiz/smoke-test-missing-service
HTTP 404

GET {{base}}/smoke-test-missing-page
HTTP 404
