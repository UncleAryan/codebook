import { useState } from 'react';
import './App.css';
import { StartScreen } from './components/StartScreen';
import { Workspace } from './components/Workspace';

function App() {
    const [book, setBook] = useState<Book | null>(null);

    return book ? <Workspace book={book} onClose={() => setBook(null)} /> : <StartScreen onOpen={setBook} />;
}

export default App;
