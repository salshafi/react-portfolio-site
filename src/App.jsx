
import { BrowserRouter as Router } from 'react-router-dom';
import MainRouter from '../MainRouter';
import { AuthProvider } from './auth/AuthContext';
const App = () => {
 return (
 <Router>
 
 <AuthProvider>
 <MainRouter />
 </AuthProvider>

 </Router>
 );
};
export default App;
