import React from "react";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";
import { ContactForm } from "../components/ContactForm";

function ContactPage(props) {
  const { info } = useFirestorePortfolio();
  return (
    <>
      <ContactForm info={info} {...props} />
    </>
  );
}

export { ContactPage };
export default ContactPage;
