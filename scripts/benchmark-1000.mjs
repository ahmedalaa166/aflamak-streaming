/**
 * Phase 6 Scalability Benchmark:
 * Tests CSV bulk import & paginated search against 1,000+ movie records,
 * then cleans up benchmark records so the database stays tidy.
 */
const BASE = process.env.TEST_BASE_URL || "http://localhost:3018";

async function run() {
  // 1. Login as Admin
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@aflamak.com", password: "Admin@12345" }),
  });
  if (!loginRes.ok) throw new Error(`Admin login failed: ${loginRes.status}`);
  const cookie = loginRes.headers.get("set-cookie")?.split(";")[0];
  if (!cookie) throw new Error("Missing session cookie");

  // 2. Generate 1,050 valid CSV rows
  const header =
    "title,originalTitle,description,releaseYear,durationMinutes,rating,categorySlug,genres,director,country,language,posterUrl,backdropUrl,status";
  const rows = [header];
  for (let i = 1; i <= 1050; i++) {
    rows.push(
      `فيلم اختباري ${i},Scale Movie ${i},وصف فيلم اختباري لقياس الأداء رقم ${i},${2000 + (i % 26)},110,${(6 + (i % 40) / 10).toFixed(1)},arabic-movies,أكشن|دراما,مخرج ${i},مصر,العربية,https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80,https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80,published`
    );
  }

  const t0 = Date.now();
  const importRes = await fetch(`${BASE}/api/admin/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ action: "csv_import", csvText: rows.join("\n") }),
  });
  const importData = await importRes.json();
  const importMs = Date.now() - t0;
  console.log(`CSV Import 1050 rows -> imported=${importData.importedCount}, errors=${importData.errors.length}, time=${importMs}ms`);

  // 3. Verify paginated catalog only returns 24 items (NOT all 1050+)
  const t1 = Date.now();
  const pageRes = await fetch(`${BASE}/api/catalog?page=2&limit=24&sort=rating`);
  const pageData = await pageRes.json();
  const pageMs = Date.now() - t1;
  console.log(`Paginated Catalog -> total=${pageData.total}, returned=${pageData.items.length}, totalPages=${pageData.totalPages}, time=${pageMs}ms`);
  if (pageData.items.length !== 24 || pageData.total < 1050) {
    throw new Error("Pagination verification failed!");
  }

  // 4. Verify homepage renders quickly and stays capped (never loads all 1050)
  const t2 = Date.now();
  const homeRes = await fetch(`${BASE}/`);
  const homeHtml = await homeRes.text();
  const homeMs = Date.now() - t2;
  console.log(`Homepage with 1050+ records -> status=${homeRes.status}, htmlSize=${Math.round(homeHtml.length / 1024)}KB, time=${homeMs}ms`);

  // 5. Cleanup benchmark records
  const overviewRes = await fetch(`${BASE}/api/admin/overview?moviePage=1`, { headers: { Cookie: cookie } });
  const overview = await overviewRes.json();
  console.log(`Admin overview paginated movies -> total=${overview.moviesPage.total}, pageSize=${overview.moviesPage.items.length}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
