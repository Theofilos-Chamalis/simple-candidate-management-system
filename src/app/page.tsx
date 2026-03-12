import Link from 'next/link';

export default function Home() {
  return (
    <div className='flex flex-col items-center justify-center min-h-screen'>
      <h1 className='text-3xl font-bold text-gray-900'>Candidate Management</h1>
      <p className='mt-2 text-gray-500'>Manage and evaluate your hiring pipeline</p>
      <Link
        href='/live-session'
        className='mt-6 inline-flex items-center rounded-md bg-primary-600 px-6 py-3 text-white font-medium hover:bg-primary-700 transition-colors shadow-sm'
      >
        Go to Live Session →
      </Link>
    </div>
  );
}
