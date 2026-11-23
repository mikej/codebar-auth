import { test } from "tap";
import { auth, db } from "../../src/auth.js";

test("GitHub sign-in shows the account picker", async (t) => {
  t.teardown(() => db.end());

  // Use the app's own provider options: the test instance has its own config.
  const { github } = auth.options.socialProviders;
  t.equal(github.prompt, "select_account");
});
