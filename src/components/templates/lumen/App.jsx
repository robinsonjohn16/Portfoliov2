import { LumenTemplateView } from './template';
import { defaultPortfolio } from './defaultPortfolio';

export default function App() { 
  return <LumenTemplateView portfolio={defaultPortfolio} />; 
}
