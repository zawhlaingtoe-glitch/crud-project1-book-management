const express = require("express");
const methodOverride = require("method-override");
const morgan = require("morgan");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { title } = require("process");

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "localhost";

// Middleware
app.use(methodOverride("_method"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Morgan logging to file
const accessLogStream = fs.createWriteStream(
    path.join(__dirname, "access.log"), { flags: "a" }
);

app.use(morgan("combined", { stream: accessLogStream }));

// Console logging middleware
app.use((req, _res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`${timestamp} ${req.method} request for '${req.url}'`);
    next();
});

// Sample Data
let books = [
    { id: 1, title: "SunShine", author: "Bob" },
    { id: 2, title: "Flower", author: "nono" },
    { id: 3, title: "book3", author: "james" },
    { id: 4, title: "book4", author: "john" },
    { id: 5, title: "book5", author: "ma hnin" },
    { id: 6, title: "book6", author: "ma hnin" },
    { id: 7, title: "book7", author: "ma hnin" },
    { id: 8, title: "book8", author: "ma hnin" },
    { id: 9, title: "book9", author: "ma hnin" },
    { id: 10, title: "book10", author: "ko mya" },
    { id: 11, title: "book11", author: "ma hnin" },
];

// Home Route (Search Working)
app.get("/", (req, res) => {
    try {
        const searchQuery = req.query.query ? req.query.query.trim().toLowerCase() : "";
        console.log(searchQuery);
        const filteredBooks = books.filter((book) => book.title.toLowerCase().includes(searchQuery.trim()) || book.author.toLowerCase().includes(searchQuery.trim()))
        res.status(200).render("home", {
            title: "Book list ",
            books: filteredBooks,
            searchQuery,
            error: null,
        })

    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
})


app.get("/books/:id/edit", async(req, res) => {

    const id = parseInt(req.params.id);
    try {
        const book = books.find((b) => b.id == id);
        if (!book || book == undefined) {
            return res
                .status(404)
                .render("form", {

                    error: null
                })
        }

        res.status(200).render("form", {
            book,
            error: null
        })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
})

app.get("/books/new", async(req, res) => {
    try {
        res.status(200).render("form", {
            book: null,
            error: null
        })
    } catch (
        error
    ) {
        res.status(500).json({ error: "Internal Server error found!" })

    }
})

app.post("/books", async(req, res) => {
    console.log(req.body);
    const { title, author } = await req.body;


    try {

        if (!title || !author || title.trim() === "" || author.trim() === "") {
            return res.status(400)
                .render("form", {
                    book: { title, author },
                    error: "Author and book are required! "
                })
        }
        const newBook = {
            id: books.length + 1,
            title,
            author,
        };

        books.push(newBook);
        res.status(201).redirect("/")
    } catch (error) {
        res.status(500).json({ error: "Internal Server error found!" })
    }
})
app.put("/books/:id", async(req, res) => {
    try {
        const id = parseInt(req.params.id);
        const book = books.find((b) => b.id == id);
        if (!book || book == undefined) {
            return res
                .status(404)
                .render("form", {
                    error: "Books not found!"
                })
        }

        book.title = req.body.title;
        book.author = req.body.author;
        res.status(200).redirect("/")
    } catch (error) {
        res.status(500).json({ error: "Interanl server error" })
    }
})
app.delete("/books/:id", async(req, res) => {
    try {
        const id = parseInt(req.params.id);
        const book = books.find((b) => b.id == id);
        if (!book || book == undefined) {
            return res
                .status(404)
                .render("index", {
                    error: "Books not found!"
                })
        }
        books = books.filter((b) => b.id != id)
        return res
            .status(204)
            .redirect("/")
    } catch (error) {
        res.status(500).json({ error: "Internal server errror" })
    }
})



app.listen(PORT, () => {
    console.log(`Your server is running at http://${HOST}:${PORT}`);
});