import React from "react";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";
import { SkillsSection } from "../components/SkillsSection";

function SkillsPage(props) {
  const { skills } = useFirestorePortfolio();
  return <SkillsSection skills={skills} {...props} />;
}

export { SkillsPage };
export default SkillsPage;
