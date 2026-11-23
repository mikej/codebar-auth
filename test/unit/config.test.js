import { test } from "tap";
import { homepagesFor } from "../../src/config.js";

test("homepagesFor returns the homepage of each callback URL", async (t) => {
  t.same(
    homepagesFor([
      "https://codebar.io/auth/codebar/callback",
      "https://codebar-staging.herokuapp.com/auth/codebar/callback",
    ]),
    ["https://codebar.io/", "https://codebar-staging.herokuapp.com/"],
  );
});

test("homepagesFor skips wildcards and malformed URLs", async (t) => {
  t.same(homepagesFor(["https://*.codebar.io/callback", "not a url", ""]), []);
});
