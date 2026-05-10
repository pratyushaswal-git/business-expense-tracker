import TransactionForm from '../components/TransactionForm.jsx';
import TransactionList from '../components/TransactionList.jsx';

export default function Transactions() {
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Transactions</h1>
      <div className="grid gap-4 md:grid-cols-[360px_1fr]">
        <TransactionForm />
        <TransactionList />
      </div>
    </section>
  );
}
