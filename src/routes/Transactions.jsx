import TransactionForm from '../components/TransactionForm.jsx';
import TransactionList from '../components/TransactionList.jsx';

export default function Transactions() {
  return (
    <section>
      <h1 className="text-2xl font-semibold mb-4">Transactions</h1>
      <div className="grid gap-6 md:grid-cols-[360px_1fr]">
        <TransactionForm />
        <TransactionList />
      </div>
    </section>
  );
}
