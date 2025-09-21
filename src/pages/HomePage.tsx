import { motion } from 'framer-motion';
import { FaVoteYea } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import NimelsaLogo from '../components/ui/NimelsaLogo';
import { useIsMobile } from '../hooks/useForm';

const HomePage = () => {
  const isMobile = useIsMobile();

  return (
    <div className="max-w-5xl mx-auto">
      {/* Hero Section */}
      <section className="py-12 md:py-20">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-accent">
              NIMELSSA <span className="text-primary">Voting Platform</span>
            </h1>
            <p className="text-lg mb-6 text-gray-700">
              Welcome to the official voting platform for the Nigerian Medical Laboratory Science Students' Association. Cast your vote for your favorite candidates and help shape the future of NIMELSSA.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/vote">
                <Button variant="primary" size="lg" className="flex items-center gap-2">
                  <FaVoteYea />
                  Start Voting
                </Button>
              </Link>
              <Link to="/results">
                <Button variant="outline" size="lg">
                  View Results
                </Button>
              </Link>
            </div>
          </motion.div>
            <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={`${isMobile ? 'order-first' : ''} flex justify-center items-center`}
          >
            <div className="bg-white p-8 rounded-lg shadow-md w-full">
              <NimelsaLogo className="w-full h-64 mx-auto" />
              <div className="mt-6 text-center">
                <h3 className="text-xl font-semibold text-accent">Nigerian Medical Laboratory Science Students' Association</h3>
                <p className="text-gray-600 mt-2">Official Voting Platform</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-12 bg-white rounded-xl shadow-sm my-12 px-6">
        <h2 className="text-3xl font-bold mb-8 text-center text-accent">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              title: 'Choose a Position',
              description: 'Select the position or award category you want to vote for from the available options.',
              icon: '🏆',
              delay: 0,
            },
            {
              title: 'Select a Candidate',
              description: 'Browse the candidates and select the one you believe deserves your vote.',
              icon: '👨‍🎓',
              delay: 0.2,
            },
            {
              title: 'Submit Your Vote',
              description: 'Choose the number of votes, complete the payment, and submit your vote securely.',
              icon: '✅',
              delay: 0.4,
            },
          ].map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: step.delay }}
            >
              <Card variant="elevated" className="h-full flex flex-col items-center text-center">
                <span className="text-4xl mb-4">{step.icon}</span>
                <h3 className="text-xl font-semibold mb-2 text-primary">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQs Section */}
      <section className="py-12">
        <h2 className="text-3xl font-bold mb-8 text-center text-accent">Frequently Asked Questions</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              question: 'How much does each vote cost?',
              answer: 'Each vote costs ₦100. You can cast multiple votes for your preferred candidate.',
            },
            {
              question: 'Is my payment information secure?',
              answer: 'Yes, we use Interswitch for payment processing, ensuring your payment information is secure.',
            },
            {
              question: 'Can I vote for multiple candidates?',
              answer: 'Yes, you can vote for different candidates across different positions or awards.',
            },
            {
              question: 'When will the results be announced?',
              answer: 'Results are updated in real-time and can be viewed on the Results page at any time.',
            },
          ].map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card variant="bordered" className="h-full">
                <h3 className="text-lg font-semibold mb-2 text-primary">{faq.question}</h3>
                <p className="text-gray-600">{faq.answer}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-bold mb-4 text-accent">Ready to Cast Your Vote?</h2>
          <p className="text-lg mb-6 text-gray-700 max-w-2xl mx-auto">
            Your vote matters! Support your favorite candidates and help shape the future of NIMELSSA.
          </p>
          <Link to="/vote">
            <Button variant="primary" size="lg" className="flex items-center gap-2 mx-auto">
              <FaVoteYea />
              Start Voting Now
            </Button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
};

export default HomePage;
