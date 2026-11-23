import { test } from "tap";
import { getTestInstance } from "../helpers/test-instance.js";
import { createApp } from "../../src/app/app.js";
import { authorizeParams } from "../helpers/oauth-flow.js";
import { PLANNER_DEFAULT_PORT } from "../../src/config.js";

test("authentication feature tests", async (t) => {
  t.test("user can logout", async (t) => {
    const testInstance = await getTestInstance(t);
    const app = createApp(testInstance.auth);
    const { getAuthHeaders } = testInstance;

    // Get auth headers via magic link
    const headers = await getAuthHeaders("logout@example.com");

    // Verify user is logged in by accessing profile
    const profileBefore = await app.request("/profile", { headers });
    t.equal(profileBefore.status, 200, "user is logged in");

    // Logout
    const res = await app.request("/logout", {
      method: "POST",
      headers,
    });

    t.equal(res.status, 302, "redirects after logout");
    t.match(res.headers.get("location"), /\//, "redirects to home");

    // Verify session is invalidated
    const profileAfter = await app.request("/profile", { headers });
    t.equal(profileAfter.status, 302, "profile requires authentication");
    t.match(
      profileAfter.headers.get("location"),
      /\/login/,
      "redirects to login",
    );
  });

  t.test("planner sign-out ends the auth session", async (t) => {
    const testInstance = await getTestInstance(t);
    const app = createApp(testInstance.auth);
    const headers = await testInstance.getAuthHeaders("planner@example.com");
    const authorizePath = `/api/auth/oauth2/authorize?${authorizeParams()}`;

    const before = await app.request(authorizePath, { headers });
    t.match(before.headers.get("location"), /code=/, "session signs user in");

    const plannerHome = `http://localhost:${PLANNER_DEFAULT_PORT}/`;
    const res = await app.request(
      `/logout?redirect_url=${encodeURIComponent(plannerHome)}`,
      { headers },
    );
    t.equal(res.status, 302, "redirects after logout");
    t.equal(res.headers.get("location"), plannerHome, "returns to the planner");

    // The old cookie must not work, even if the browser keeps it.
    const after = await app.request(authorizePath, { headers });
    t.match(after.headers.get("location"), /^\/login/, "asks for a login");
  });

  t.test("logout ignores redirects to other sites", async (t) => {
    const testInstance = await getTestInstance(t);
    const app = createApp(testInstance.auth);
    const headers = await testInstance.getAuthHeaders("evil@example.com");

    const res = await app.request(
      `/logout?redirect_url=${encodeURIComponent("https://evil.com/")}`,
      { headers },
    );
    t.equal(res.headers.get("location"), "/?message=Bye!", "stays on auth app");
  });
});
