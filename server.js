const express = require("express");
require("dotenv").config();

const { pool, initializeDatabase } = require("./config/db");

const app = express();

app.use(express.json());


// 1 - Create Product
app.post("/products", async (req, res) => {
    try {
        const { ProductName, Price, StockQuantity, SupplierID } = req.body;

        if (!ProductName || Price == null || StockQuantity == null || SupplierID == null) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const [result] = await pool.execute(
            "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
            [ProductName, Price, StockQuantity, SupplierID]
        );

        res.status(201).json({
            message: "Product Created Successfully",
            ProductID: result.insertId
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2 - Retrieve All Products
app.get("/products", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM Products");

        res.status(200).json(rows);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3 - Retrieve Product By ID
app.get("/products/:id", async (req, res) => {
    try {
        const [rows] = await pool.execute(
            "SELECT * FROM Products WHERE ProductID = ?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Product Not Found" });
        }

        res.status(200).json(rows[0]);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4 - Update Product
app.put("/products/:id", async (req, res) => {
    try {
        const { ProductName, Price, StockQuantity, SupplierID } = req.body;

        if (!ProductName || Price == null || StockQuantity == null || SupplierID == null) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const [result] = await pool.execute(
            "UPDATE Products SET ProductName = ?, Price = ?, StockQuantity = ?, SupplierID = ? WHERE ProductID = ?",
            [ProductName, Price, StockQuantity, SupplierID, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product Not Found" });
        }

        res.status(200).json({ message: "Product Updated Successfully" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 5 - Delete Product
app.delete("/products/:id", async (req, res) => {
    try {
        const [result] = await pool.execute(
            "DELETE FROM Products WHERE ProductID = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product Not Found" });
        }

        res.status(200).json({ message: "Product Deleted Successfully" });

    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                message: "Cannot delete product because it has sales records"
            });
        }

        res.status(500).json({ message: error.message });
    }
});


// 1 - Create Supplier
app.post("/suppliers", async (req, res) => {
    try {
        const { SupplierName, ContactNumber } = req.body;

        if (!SupplierName || !ContactNumber) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const [result] = await pool.execute(
            "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
            [SupplierName, ContactNumber]
        );

        res.status(201).json({
            message: "Supplier Created Successfully",
            SupplierID: result.insertId
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2 - Retrieve All Suppliers
app.get("/suppliers", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM Suppliers");

        res.status(200).json(rows);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3 - Update Supplier
app.put("/suppliers/:id", async (req, res) => {
    try {
        const { SupplierName, ContactNumber } = req.body;

        if (!SupplierName || !ContactNumber) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const [result] = await pool.execute(
            "UPDATE Suppliers SET SupplierName = ?, ContactNumber = ? WHERE SupplierID = ?",
            [SupplierName, ContactNumber, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Supplier Not Found" });
        }

        res.status(200).json({ message: "Supplier Updated Successfully" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4 - Delete Supplier
app.delete("/suppliers/:id", async (req, res) => {
    try {
        const [result] = await pool.execute(
            "DELETE FROM Suppliers WHERE SupplierID = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Supplier Not Found" });
        }

        res.status(200).json({ message: "Supplier Deleted Successfully" });

    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                message: "Cannot delete supplier because it has products"
            });
        }

        res.status(500).json({ message: error.message });
    }
});



 // 1 - Record a Sale
app.post("/sales", async (req, res) => {
    try {
        const { ProductID, QuantitySold, SaleDate } = req.body;

        if (ProductID == null || QuantitySold == null || !SaleDate) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (!Number.isInteger(Number(QuantitySold)) || Number(QuantitySold) <= 0) {
            return res.status(400).json({ message: "QuantitySold must be a positive integer" });
        }

        const [result] = await pool.execute(
            "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)",
            [ProductID, QuantitySold, SaleDate]
        );

        res.status(201).json({
            message: "Sale Recorded Successfully",
            SaleID: result.insertId
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2 - Retrieve All Sales
app.get("/sales", async (req, res) => {
    try {
        const [rows] = await pool.execute("SELECT * FROM Sales");

        res.status(200).json(rows);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3 - Retrieve Sales For Specific Product
app.get("/sales/product/:id", async (req, res) => {
    try {
        const [rows] = await pool.execute(
            "SELECT * FROM Sales WHERE ProductID = ?",
            [req.params.id]
        );

        res.status(200).json(rows);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});



 // 1 - Add Category Column
app.post("/products/add-category", async (req, res) => {
    try {
        await pool.query(`
            ALTER TABLE Products
            ADD COLUMN Category VARCHAR(100)
        `);

        res.status(200).json({
            message: "Category Column Added Successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2 - Remove Category Column
app.delete("/products/remove-category", async (req, res) => {
    try {
        await pool.query(`
            ALTER TABLE Products
            DROP COLUMN Category
        `);

        res.status(200).json({
            message: "Category Column Removed Successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3 - Change ContactNumber To VARCHAR(15)
app.put("/suppliers/change-contact-type", async (req, res) => {
    try {
        await pool.query(`
            ALTER TABLE Suppliers
            MODIFY COLUMN ContactNumber VARCHAR(15)
        `);

        res.status(200).json({
            message: "ContactNumber Changed To VARCHAR(15) Successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4 - Add NOT NULL To ProductName
app.put("/products/product-name-not-null", async (req, res) => {
    try {
        await pool.query(`
            ALTER TABLE Products
            MODIFY COLUMN ProductName TEXT NOT NULL
        `);

        res.status(200).json({
            message: "ProductName Changed To NOT NULL Successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6 - Insert Supplier, Products and Sale
app.post("/api/seed", async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        let [suppliers] = await connection.execute(
            "SELECT SupplierID FROM Suppliers WHERE SupplierName = ?",
            ["FreshFoods"]
        );

        let supplierID;

        if (suppliers.length === 0) {
            const [supplier] = await connection.execute(
                "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
                ["FreshFoods", "01001234567"]
            );

            supplierID = supplier.insertId;
        } else {
            supplierID = suppliers[0].SupplierID;
        }

        const products = [
            ["Milk", 15.00, 50],
            ["Bread", 10.00, 30],
            ["Eggs", 20.00, 40]
        ];

        let milkID;

        for (const product of products) {
            const [existing] = await connection.execute(
                "SELECT ProductID FROM Products WHERE ProductName = ? AND SupplierID = ?",
                [product[0], supplierID]
            );

            let productID;

            if (existing.length === 0) {
                const [result] = await connection.execute(
                    "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
                    [product[0], product[1], product[2], supplierID]
                );

                productID = result.insertId;
            } else {
                productID = existing[0].ProductID;
            }

            if (product[0] === "Milk") {
                milkID = productID;
            }
        }

        const [existingSale] = await connection.execute(
            "SELECT SaleID FROM Sales WHERE ProductID = ? AND QuantitySold = ? AND SaleDate = ?",
            [milkID, 2, "2025-05-20"]
        );

        if (existingSale.length === 0) {
            await connection.execute(
                "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)",
                [milkID, 2, "2025-05-20"]
            );
        }

        await connection.commit();

        res.status(200).json({
            message: "Supplier, Products and Sale Inserted Successfully"
        });

    } catch (error) {
        await connection.rollback();

        res.status(500).json({
            message: error.message
        });

    } finally {
        connection.release();
    }
});


// 7 - Update Bread Price
app.put("/products/update-bread-price", async (req, res) => {
    try {
        const [result] = await pool.execute(
            "UPDATE Products SET Price = ? WHERE ProductName = ?",
            [25.00, "Bread"]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Bread Not Found"
            });
        }

        res.status(200).json({
            message: "Bread Price Updated Successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// 8 - Delete Eggs
app.delete("/products/delete-eggs", async (req, res) => {
    try {
        const [result] = await pool.execute(
            "DELETE FROM Products WHERE ProductName = ?",
            ["Eggs"]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Eggs Not Found"
            });
        }

        res.status(200).json({
            message: "Eggs Deleted Successfully"
        });

    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                message: "Cannot delete Eggs because it has sales records"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
});


// 9 - Total Quantity Sold For Each Product
app.get("/sales/total-quantity", async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT
                Products.ProductID,
                Products.ProductName,
                COALESCE(SUM(Sales.QuantitySold), 0) AS TotalQuantitySold
            FROM Products
            LEFT JOIN Sales
            ON Products.ProductID = Sales.ProductID
            GROUP BY Products.ProductID, Products.ProductName
        `);

        res.status(200).json(rows);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});



// 10 - Product With Highest Stock Quantity
app.get("/products/highest-stock", async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT *
            FROM Products
            ORDER BY StockQuantity DESC
            LIMIT 1
        `);

        if (rows.length === 0) {
            return res.status(404).json({
                message: "No Products Found"
            });
        }

        res.status(200).json(rows[0]);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});



// 11 - Suppliers Names Start With F
app.get("/suppliers/start-with-f", async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT *
            FROM Suppliers
            WHERE SupplierName LIKE 'F%'
        `);

        res.status(200).json(rows);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});



// 12 - Products Never Sold
app.get("/products/never-sold", async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT Products.*
            FROM Products
            LEFT JOIN Sales
            ON Products.ProductID = Sales.ProductID
            WHERE Sales.ProductID IS NULL
        `);

        res.status(200).json(rows);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});



// 13 - Retrieve All Sales With Product Name
app.get("/sales/report", async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT
                Products.ProductName,
                Sales.QuantitySold,
                Sales.SaleDate
            FROM Sales
            INNER JOIN Products
            ON Sales.ProductID = Products.ProductID
        `);

        res.status(200).json(rows);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});




async function startServer() {
    try {
        await initializeDatabase();

        app.listen(process.env.PORT || 3000, () => {
            console.log(`Server running on port ${process.env.PORT || 3000}`);
        });

    } catch (error) {
        console.log("Server Error:", error.message);
    }
}

startServer();
