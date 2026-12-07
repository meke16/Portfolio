import React from "react";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";
import BlogSection from "../components/BlogSection";

function BlogPage(props) {
  const { blogs } = useFirestorePortfolio();
  return <BlogSection blogs={blogs} {...props} />;
}

export { BlogPage };
export default BlogPage;
