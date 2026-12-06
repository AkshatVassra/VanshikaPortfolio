import { Helmet } from 'react-helmet-async';
import { ContactPageClient } from "@/components/contact/ContactPageClient";

export default function ContactPage() {
  return (
    <>
      <Helmet>
        <title>Contact | Vanshika Batra</title>
        <meta name="description" content="Book a luxury interior design consultation with Vanshika Batra." />
      </Helmet>
      <ContactPageClient />
    </>
  );
}
