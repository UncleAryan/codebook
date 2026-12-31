import { useEffect, useState } from 'react';
import { TrashIcon } from './TrashIcon';

type Props = {
    onOpen: (book: Book) => void;
};

export function StartScreen({ onOpen }: Props) {
    const [books, setBooks] = useState<Book[]>([]);
    const [busy, setBusy] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        window.api.listBooks().then(setBooks, (error) => console.error('Could not load recent Books', error));
    }, []);

    async function open(request: () => Promise<Book | null>) {
        setBusy(true);
        setErrorMessage(null);

        try {
            const book = await request();
            if (book) {
                onOpen(book);
            }
        } catch (error) {
            console.error('Could not open Book', error);
            setErrorMessage("Couldn't open that Book. Its folder may have been moved or deleted.");
        }

        setBusy(false);
    }

    async function remove(book: Book) {
        setBusy(true);
        setErrorMessage(null);

        try {
            await window.api.deleteBook(book.path);
            setBooks(await window.api.listBooks());
        } catch (error) {
            console.error('Could not delete Book', error);
            setErrorMessage("Couldn't delete that Book. It is still in your list.");
        }

        setBusy(false);
    }

    return (
        <main className="start-screen">
            <h1>Codebook</h1>
            <p>A Book is a folder on your computer where your notes live.</p>

            <button className="choose-book" disabled={busy} onClick={() => open(window.api.chooseBook)}>Choose a folder</button>

            {errorMessage && <p role="alert">{errorMessage}</p>}

            {books.length > 0 && (
                <section>
                    <h2>Recent Books</h2>
                    <ul className="book-list">
                        {books.map((book) => (
                            <li key={book.path} className="book-row">
                                <button className="book-item" disabled={busy} onClick={() => open(() => window.api.openBook(book.path))}>
                                    <span>{book.name}</span>
                                    <span className="book-path">{book.path}</span>
                                </button>

                                <button className="book-delete" aria-label={`Delete ${book.name}`} title="Delete Book" disabled={busy} onClick={() => remove(book)}>
                                    <TrashIcon />
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </main>
    );
}
