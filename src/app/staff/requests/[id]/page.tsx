import StaffRequestDetail from "@/components/staff/StaffRequestDetail";

export const metadata = { title: "Request" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StaffRequestDetail id={id} />;
}
