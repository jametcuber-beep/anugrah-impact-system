export const impactStats = [
  {
    label: "Total Donations",
    value: "Rp 2.4 M",
    sub: "Verified contributions this year",
    trend: "+12% from last month",
  },
  {
    label: "Active Programs",
    value: "8",
    sub: "Serving communities across Indonesia",
    trend: "3 launching soon",
  },
  {
    label: "Families Helped",
    value: "1,240",
    sub: "Families reached this month",
    trend: "+86 this week",
  },
  {
    label: "Partner Contributions",
    value: "Rp 890 Jt",
    sub: "Foundations, churches & individuals",
    trend: "14 active partners",
  },
];

export const projectFunding = [
  {
    name: "Church MakeOver",
    raised: 720_000_000,
    goal: 1_000_000_000,
    status: "active" as const,
    color: "bg-brand-red",
  },
  {
    name: "Adikku Sayang",
    raised: 450_000_000,
    goal: 600_000_000,
    status: "active" as const,
    color: "bg-brand-orange",
  },
  {
    name: "Compassion",
    raised: 980_000_000,
    goal: 1_000_000_000,
    status: "funded" as const,
    color: "bg-brand-gold",
  },
  {
    name: "Outreach Ministry",
    raised: 180_000_000,
    goal: 500_000_000,
    status: "urgent" as const,
    color: "bg-brand-yellow",
  },
];

export const recentDonations = [
  {
    id: "1",
    donor: "Grace Community Church",
    project: "Church MakeOver",
    amount: "Rp 50.000.000",
    status: "completed" as const,
    date: "28 Jun 2026",
  },
  {
    id: "2",
    donor: "Sarah Wijaya",
    project: "Adikku Sayang",
    amount: "Rp 2.500.000",
    status: "active" as const,
    date: "27 Jun 2026",
  },
  {
    id: "3",
    donor: "Hope Foundation",
    project: "Compassion",
    amount: "Rp 100.000.000",
    status: "completed" as const,
    date: "26 Jun 2026",
  },
  {
    id: "4",
    donor: "Anonymous Partner",
    project: "Outreach Ministry",
    amount: "Rp 15.000.000",
    status: "pending" as const,
    date: "25 Jun 2026",
  },
  {
    id: "5",
    donor: "Bethany Fellowship",
    project: "Church MakeOver",
    amount: "Rp 25.000.000",
    status: "active" as const,
    date: "24 Jun 2026",
  },
];

export const partnerActivity = [
  {
    id: "1",
    name: "Grace Community Church",
    type: "Monthly giving",
    update: "Committed Rp 10jt/month for Church MakeOver",
    status: "active" as const,
  },
  {
    id: "2",
    name: "Hope Foundation",
    type: "Project sponsorship",
    update: "Final tranche received for Compassion program",
    status: "completed" as const,
  },
  {
    id: "3",
    name: "Bethany Fellowship",
    type: "In-kind support",
    update: "Volunteer team scheduled for outreach next week",
    status: "pending" as const,
  },
  {
    id: "4",
    name: "Living Water Org",
    type: "Emergency fund",
    update: "Urgent request for Outreach Ministry supplies",
    status: "urgent" as const,
  },
];

export const reports = [
  {
    id: "1",
    title: "Monthly Donation Report",
    description: "Full breakdown of June giving by program and partner",
    date: "Ready · 28 Jun 2026",
    status: "completed" as const,
  },
  {
    id: "2",
    title: "Program Impact Summary",
    description: "Families reached, projects funded, and outcomes tracked",
    date: "Draft · due 30 Jun",
    status: "pending" as const,
  },
  {
    id: "3",
    title: "Partner Transparency Report",
    description: "Contribution records and fund allocation for partners",
    date: "Ready · 25 Jun 2026",
    status: "completed" as const,
  },
];

export const monthlyGiving = [
  { month: "Jan", amount: 180 },
  { month: "Feb", amount: 210 },
  { month: "Mar", amount: 195 },
  { month: "Apr", amount: 240 },
  { month: "May", amount: 265 },
  { month: "Jun", amount: 290 },
];
