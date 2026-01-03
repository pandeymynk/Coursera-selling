(async function () {
  const fs = require("fs");
  fs.writeFileSync("m:\\ProjectsBackend\\scripts\\e2e.log", "");
  function appendLog(s) {
    fs.appendFileSync("m:\\ProjectsBackend\\scripts\\e2e.log", s + "\n");
  }
  console.log("Starting E2E tests");
  appendLog("Starting E2E tests");
  const base = "http://localhost:3000";

  // ensure fetch available (Node older versions may not have fetch)
  let _fetch = typeof fetch !== "undefined" ? fetch : null;
  if (!_fetch) {
    try {
      const nf = await import("node-fetch");
      _fetch = nf.default;
    } catch (e) {
      console.error("fetch not available and node-fetch not installed");
      process.exit(1);
    }
  }

  async function request(path, opts) {
    const res = await _fetch(base + path, opts);
    const json = await res.json().catch(() => null);
    return { status: res.status, ok: res.ok, body: json };
  }

  async function signupOrSignin(signupPath, signinPath, creds) {
    let r = await request(signupPath, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creds),
    });
    console.log(signupPath, r.status, r.body);
    if (r.body && r.body.token) return r.body.token;
    if (
      r.status === 409 ||
      (r.body &&
        r.body.message &&
        r.body.message.toLowerCase().includes("exists"))
    ) {
      // try signin
      const s = await request(signinPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: creds.email, password: creds.password }),
      });
      console.log(signinPath, s.status, s.body);
      return s.body && s.body.token;
    }
    return null;
  }

  try {
    const adminCreds = {
      email: "admin@example.com",
      firstName: "Admin",
      lastName: "User",
      password: "Admin@1234",
    };
    const adminToken = await signupOrSignin(
      "/api/v1/admin/signup",
      "/api/v1/admin/signin",
      adminCreds
    );
    console.log("admin token:", !!adminToken);

    const userCreds = {
      email: "user@example.com",
      firstName: "Normal",
      lastName: "User",
      password: "User@1234",
    };
    const userToken = await signupOrSignin(
      "/api/v1/user/signup",
      "/api/v1/user/signin",
      userCreds
    );
    console.log("user token:", !!userToken);

    if (!adminToken || !userToken) {
      console.error("Missing tokens, aborting tests");
      process.exit(1);
    }

    // Create a course
    const createRes = await request("/api/v1/admin/course", {
      method: "POST",
      headers: { "Content-Type": "application/json", token: adminToken },
      body: JSON.stringify({
        title: "E2E Test Course " + Date.now(),
        description: "Auto created course",
        imageUrl: "",
        price: 9.99,
      }),
    });
    console.log("/api/v1/admin/course", createRes.status, createRes.body);

    // List courses
    const list = await request("/api/v1/course/getcourses");
    console.log(
      "/api/v1/course/getcourses",
      list.status,
      list.body && list.body.courses
        ? list.body.courses.length + " courses"
        : list.body
    );
    const course =
      list.body &&
      list.body.courses &&
      list.body.courses[list.body.courses.length - 1];
    if (!course) {
      console.error("No course available to purchase");
      process.exit(1);
    }

    // Purchase
    const purchase = await request("/api/v1/course/purchaseItem", {
      method: "POST",
      headers: { "Content-Type": "application/json", token: userToken },
      body: JSON.stringify({ courseId: course._id }),
    });
    console.log("/api/v1/course/purchaseItem", purchase.status, purchase.body);

    // Get purchased
    const purchases = await request("/api/v1/user/purchased", {
      method: "GET",
      headers: { token: userToken },
    });
    console.log("/api/v1/user/purchased", purchases.status, purchases.body);

    console.log("E2E flow finished");
  } catch (e) {
    console.error("Test error", e);
    process.exit(1);
  }
})();
