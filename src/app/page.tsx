import ChilikaApp from "@/components/ChilikaApp";
import { loadDistributionsFromExcel } from "@/lib/excelLoader";

export default function HomePage() {
  const data = loadDistributionsFromExcel();
  return <ChilikaApp data={data} />;
}
