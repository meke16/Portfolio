import React from "react";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";
import ProjectsSection from "../components/ProjectsSection";

function ProjectsPage(props) {
  const { projects } = useFirestorePortfolio();
  return <ProjectsSection projects={projects} {...props} />;
}

export { ProjectsPage };
export default ProjectsPage;
