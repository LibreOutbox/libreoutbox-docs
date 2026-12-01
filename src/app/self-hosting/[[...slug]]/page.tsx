import { sectionRoute } from "@/components/docs-route";

const route = sectionRoute("self-hosting");

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
