import { Helmet } from 'react-helmet-async';
import { AIAssistantClient } from "@/components/ai/AIAssistantClient";

export default function AIAssistantPage() {
  return (
    <>
      <Helmet>
        <title>AI Design Assistant | Vanshika Batra</title>
        <meta name="description" content="Upload room images for AI-powered style suggestions or chat with our interior design expert." />
      </Helmet>
      <AIAssistantClient />
    </>
  );
}
