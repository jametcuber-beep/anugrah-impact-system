import Badge from "./Badge";
import { Th, Td } from "./PageHeader";

type DonationStatus = "active" | "pending" | "urgent" | "completed" | "funded";

export interface DonationRow {
  id: string;
  donor: string;
  project: string;
  amount: string;
  status: DonationStatus;
  date: string;
}

interface DonationTableProps {
  donations: DonationRow[];
}

export default function DonationTable({ donations }: DonationTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px]">
        <thead>
          <tr className="border-b border-border-beige/50">
            <Th>Donor</Th>
            <Th>Project</Th>
            <Th>Amount</Th>
            <Th>Status</Th>
            <Th>Date</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-beige/30">
          {donations.map((d) => (
            <tr key={d.id} className="transition hover:bg-cream-hover/40">
              <Td className="font-medium text-charcoal">{d.donor}</Td>
              <Td>{d.project}</Td>
              <Td className="font-semibold text-brand-red">{d.amount}</Td>
              <Td>
                <Badge variant={d.status} />
              </Td>
              <Td className="text-brown-muted">{d.date}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
