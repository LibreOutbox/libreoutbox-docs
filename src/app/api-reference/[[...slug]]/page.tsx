import { sectionRoute } from "@/components/docs-route";

const route = sectionRoute("api-reference");

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
