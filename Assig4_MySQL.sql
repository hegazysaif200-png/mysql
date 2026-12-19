USE retail_store;

SELECT * FROM Suppliers
WHERE SupplierName = 'FreshFoods';

SELECT * FROM Products
WHERE SupplierID = (
    SELECT SupplierID FROM Suppliers
    WHERE SupplierName = 'FreshFoods'
);

SELECT * FROM Sales
WHERE ProductID = (
    SELECT ProductID FROM Products
    WHERE ProductName = 'Milk'
    AND SupplierID = (
        SELECT SupplierID FROM Suppliers
        WHERE SupplierName = 'FreshFoods'
    )
);

USE retail_store;

SELECT * FROM Products
WHERE ProductName = 'Bread';

USE retail_store;

SELECT * FROM Products
WHERE ProductName = 'Eggs';


CREATE USER IF NOT EXISTS 'store_manager'@'localhost'
IDENTIFIED BY 'Store@12345';
GRANT SELECT, INSERT, UPDATE
ON retail_store.*
TO 'store_manager'@'localhost';
SHOW GRANTS FOR 'store_manager'@'localhost';


REVOKE UPDATE
ON retail_store.*
FROM 'store_manager'@'localhost';
SHOW GRANTS FOR 'store_manager'@'localhost';

GRANT DELETE
ON retail_store.Sales
TO 'store_manager'@'localhost';
SHOW GRANTS FOR 'store_manager'@'localhost';