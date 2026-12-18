// Discover only public service landing links, never form actions or session URLs.
const origin = "https://banglarbhumi.gov.in";
const screens = new Map([
  ["KnowYourProperty","property"],["KnowYourPropertySearch","property"],
  ["RORRequest","ror"],["PlotMapRequest","map"],["MutationApplication","mutation"],
  ["ConversionApplication","conversion"],["LandRevenue","revenue"],
  ["ApplicationStatus","status"],["WarishApplication","warish"],
  ["NoDueCertificate","dues"],["PublicGrievance","grievance"],
  ["MouzaInformation","mouza"],["PlotIndexRequest","index"]
]);
export function publicLink(href, base) {
  try {
    const url = new URL(href,base);
    if (url.origin !== origin || url.username || url.password || url.search || url.hash) return;
    const match = /^\/BanglarBhumi\/([A-Za-z]+)\.action$/.exec(url.pathname);
    if (match && screens.has(match[1])) return [screens.get(match[1]),url.pathname];
  } catch { /* Ignore malformed links. */ }
}

async function readPortal() {
  const controller = new AbortController();
  const timeout = setTimeout(()=>controller.abort(),8000);
  let status = "unreachable";
  try {
    let url = new URL(origin);
    for(let n=0;n<3;n++) {
      const page = await fetch(url,{redirect:"manual",signal:controller.signal,headers:{Accept:"text/html"}});
      status = String(page.status);
      if (page.status>=300 && page.status<400 && page.headers.has("location")) {
        url = new URL(page.headers.get("location"),url);
        if(url.origin!==origin || url.username || url.password || url.search || url.pathname.includes(";")) break;
        continue;
      }
      if (!page.ok || !page.headers.get("content-type")?.includes("text/html")) break;
      const links = {};
      const parser = new HTMLRewriter().on("a[href]",{
        element(element) {
          const pair = publicLink(element.getAttribute("href"),url);
          if (pair) links[pair[0]]=pair[1];
        }
      });
      await parser.transform(page).arrayBuffer();
      return {links,status};
    }
  } catch { /* Keep the portal homepage as the fallback. */ }
  finally { clearTimeout(timeout); }
  return {links:{},status};
}

export async function onRequestGet({waitUntil,request}) {
  const cache = caches.default;
  const key = new URL("/api/portal",request.url).href;
  const previous = await cache.match(key);
  if(previous) return previous;
  const result = await readPortal();
  const response = Response.json(result,{
    headers:{"Cache-Control":"public, max-age=900","Access-Control-Allow-Origin":"https://appassets.androidplatform.net"}
  });
  waitUntil(cache.put(key,response.clone()));
  return response;
}
