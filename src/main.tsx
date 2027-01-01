import { createRoot } from "react-dom/client";
import { EligibilityChecker } from "./components/EligibilityChecker";
import { GrantEstimator } from "./components/GrantEstimator";
import { GuideOptIn } from "./components/GuideOptIn";
import "./site.css";

const checker = document.getElementById("checker");
if (checker) {
  createRoot(checker).render(
    <EligibilityChecker
      defaultCounty={checker.dataset.county || ""}
      privacyHref={checker.dataset.privacyHref || "privacy/"}
      guideHref={checker.dataset.guideHref || ""}
    />,
  );
}

const estimator = document.getElementById("grant-estimator");
if (estimator) {
  createRoot(estimator).render(<GrantEstimator costGuideHref={estimator.dataset.costGuide || "guides/"} />);
}

const optin = document.getElementById("guide-optin");
if (optin) {
  createRoot(optin).render(
    <GuideOptIn base={optin.dataset.base || ""} sourcePage={optin.dataset.sourcePage || location.pathname} />,
  );
}
