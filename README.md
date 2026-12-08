# NearZo – Hyperlocal Retail Marketplace

NearZo is a web application that connects customers looking for specific products with nearby physical stores selling them.

Sometimes you want to buy something from a physical store rather than online, whether it's because you want to inspect the product before purchasing, online prices are too high, or the product isn't commonly available in stores.

NearZo aims to solve this by helping customers discover local retailers offering the products they're looking for, compare prices, check store locations, and reserve products for in-store pickup.

## Features

### For Customers
- **Product Search:** Search for products and discover offers from nearby retailers.
- **Compare Offers:** View multiple offers for the same product, including prices, store locations, and distances.
- **Nearby Stores:** Discover retailers based on their geographical location.
- **Product Reservations:** Reserve products at physical stores for in-store pickup.

### For Retailers
- **Shop Registration:** Register a store and select its location using an interactive map.
- **Custom Products:** Create product listings manually, including names, descriptions, and images. Designed primarily for handmade, locally produced, and unique products.
- **Identified Products:** Add existing products using their barcode (GTIN). Product information, including names, descriptions, and images, is retrieved from external product APIs.
- **Offer Management:** Create offers for products by specifying their price and quantity.
- **Shop Dashboard:** Manage product offers and view reservations made by customers.

## How It Works

NearZo separates products from offers.

A product represents a unique item in the application, while an offer represents a particular retailer's listing for that product.

For example, multiple stores can sell the same product, but each store can have its own price and available quantity.

This allows customers to discover a product once and compare offers from different retailers.

There are two types of products:

- **Custom Products:** Created manually by retailers, with their own product details and images.
- **Identified Products:** Identified using a GTIN/barcode. Product details are fetched from external product data providers.

## Architecture

NearZo uses two separate servers: an Express.js frontend server and a NestJS backend server.

- **Frontend Server (Express.js):** Serves static HTML, CSS, and JavaScript files and handles both client-side rendering (CSR) and server-side rendering (SSR) using EJS templates.
- **Backend Server (NestJS):** Handles API requests, application business logic, services, and database operations.
- **Communication:** The frontend server communicates with the backend through HTTP API requests. For server-side rendering, Express fetches the required data from the backend before rendering the EJS templates.


## Technical Highlights

- **Database Design:** Designed a relational data model that separates products, retailer offers, shops, users, and reservations.
- **Geospatial Queries:** Uses PostgreSQL with PostGIS to store shop locations and perform location-based searches and distance calculations.
- **Full-Text Search:** Uses PostgreSQL full-text search with `tsvector` and GIN indexing for product discovery.
- **External API Integration:** Integrates product data providers to retrieve product information using barcode identifiers.
- **API Caching:** Caches external product API responses to reduce redundant requests and manage daily API usage limits.
- **API Usage Tracking:** Tracks provider-specific API limits, remaining requests, and reset times.

## Tech Stack

| Area | Technologies |
|---|---|
| Backend | Node.js, NestJS |
| Frontend Server | Express.js |
| Frontend | HTML, CSS, JavaScript |
| Templating | EJS |
| Database | PostgreSQL |
| ORM | Prisma |
| Geospatial | PostGIS |
| Search | PostgreSQL Full-Text Search |
| Authentication | Session-based authentication |

## Screenshots

### 1. Shop Registration
Retailers can register their stores and select their shop location using an interactive map.

![Shop Registration](screenshots/shopRegistration.png)

### 2. Add Product
Retailers can choose between creating a custom product or adding an existing identified product.

![Add Product](screenshots/addProductPage.png)

### 3. Add Identified Product
Retailers can enter a product's barcode to retrieve its details from external product APIs.

![Add Identified Product](screenshots/addIdentifiedProductPage.png)

### 4. Product Search
Customers can search for products they want to purchase.

![Product Search](screenshots/searchProducts.png)

### 5. Compare Offers
Customers can view offers from different retailers, compare prices, and check store locations and distances.

![Compare Offers](screenshots/compareOffers.png)

### 6. Shop Dashboard
Retailers can manage their offers and view reservations made by customers.

![Shop Dashboard](screenshots/shopDashboard.png)


## Project Information

NearZo was developed as a university semester project by a team of four.

I was primarily responsible for the backend development, including the application architecture, database schema and relationships, backend services, API routes, and core business logic.

