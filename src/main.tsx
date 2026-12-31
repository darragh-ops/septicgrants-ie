import { createRoot } from "react-dom/client";
import { EligibilityChecker } from "./components/EligibilityChecker";
import "./site.css";

const root = document.getElementById("checker");
if (root) {
  createRoot(root).render(
    <EligibilityChecker
      defaultCounty={root.dataset.county || ""}
      privacyHref={root.dataset.privacyHref || "privacy/"}
    />,
  );
}
