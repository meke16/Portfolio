import React from "react";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";
import TestimonialsSlider from "../components/TestimonialsSlider";

function TestimonialsPage(props) {
  const { testimonials } = useFirestorePortfolio();
  return <TestimonialsSlider testimonials={testimonials} {...props} />;
}

export { TestimonialsPage };
export default TestimonialsPage;
