import { useEffect, useState } from 'react';

type Props = {
    onOpen: (book: Book) => void;
};

export function StartScreen({ onOpen }: Props) {
    const [books, setBooks] = useState<Book[]>([]);
    const [opening, setOpening] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        window.api.listBooks().then(setBooks, (error) => console.error('Could not load recent Books', error));
    }, []);

    async function open(request: () => Promise<Book | null>) {
        setOpening(true);
        setFailed(false);

        try {
            const book = await request();
            if (book) {
                onOpen(book);
            }
        } catch (error) {
            console.error('Could not open Book', error);
            setFailed(true);
        }

        setOpening(false);
    }

    return (
        <main className="start-screen">
            <h1>Codebook</h1>
            <p>A Book is a folder on your computer where your notes live.</p>

            <button className="choose-book" disabled={opening} onClick={() => open(window.api.chooseBook)}>Choose a folder</button>

            {failed && <p role="alert">Couldn't open that Book. Its folder may have been moved or deleted.</p>}

            {books.length > 0 && (
                <section>
                    <h2>Recent Books</h2>
                    <ul className="book-list">
                        {books.map((book) => (
                            <li key={book.path}>
                                <button className="book-item" disabled={opening} onClick={() => open(() => window.api.openBook(book.path))}>
                                    <span>{book.name}</span>
                                    <span className="book-path">{book.path}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </main>
    );
}
