const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5173;

//////////////////////////////// EJS templates
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


///////////////////////// SSR route

/////Product Routes
app.get('/productList', async (req, res) => {
    const response = await fetch("http://localhost:3000/products", {method: "GET"});

    if(!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
    }

    const products = await response.json();

    res.render('products/products', {
        products
    });
});

app.get('/productListing/:id', async (req, res) => {
    const productId = req.params.id;

    const productRes = await fetch(`http://localhost:3000/products/${productId}`, {method: "GET"});
    
    if(!productRes.ok) {
        const error = await productRes.json();
        throw new Error(error.message);
    }

    const product = await productRes.json();

    const authRes = await fetch("http://localhost:3000/auth/me", {
      method: "GET",
      headers: {
        Cookie: req.headers.cookie || ""
      }
    });
    
    if(authRes.ok) {
      const authData = await authRes.json();
      res.render('products/productView', {product, isShop: authData.userType === 'shop'});
      console.log("authRes: ok");
      console.log(authData.userType === 'shop');
    } else {
      res.render('products/productView', {product, isShop: false});
      console.log("authRes: not ok");

      const error = await authRes.json();
      console.log(error);
    }
});

/////User-Shop Routes
app.get('/store/:id', async (req, res) => {
  const storeId = req.params.id;

  const storeRes = await fetch(`http://localhost:3000/shop/${storeId}`);
  if (!storeRes.ok) {
    const error = await storeRes.json();
    throw new Error(error.message);
  }

  const store = await storeRes.json();
  if (!store){
    throw new Error("Store not found");
  }

  const offerRes = await fetch(`http://localhost:3000/offers/seller/${store.id}`);
  if(!offerRes.ok) {
    const error = await offerRes.json();
    throw new Error(error.message);
  }
  const offers = await offerRes.json();

  res.render('users-shops/storeProfile', {store, offers});
});


//Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// Static files middleware
app.get('/{*splat}', (req, res, next) => {
  const filePath = path.join(
    __dirname,
    'public',
    `${req.path}.html`
  );

  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  }

  next();
});

// Static files
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log(`Frontend running at http://localhost:${PORT}`);
  console.log(path.join(__dirname, 'public'));
});