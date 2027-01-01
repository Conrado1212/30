const express = require("express");
const cors = require("cors"); 
const port = process.env.PORT || 3000;
const app = express();
const path = require('path');
const { isDataView } = require("util/types");

const validateId = require('./utils/validateId.js');
const validateBody = require('./utils/validateBody.js');


app.use(cors());
app.use(express.json());


app.use(express.static(path.join(__dirname, 'main')));
app.use((req,res, next)=>{
    console.log('Request Headers:', req.headers);
    const resSend = res.send;
    res.send = function(body){
        console.log('Res Body:', body);
        resSend.call(this, body);
    }
    next();
});
const dynamic ={};

//endpointy, tablica przechowującą nazwy endpointów.
//const endpoints =[];
//id
//let id = 1;
//tworzenie nowego endpointu 
app.post('/new', (req,res)=>{
    
    const { endpoint,description, data } = req.body;
    //dodanie nowego endpointu 

    if(!endpoint || !data || typeof data !== 'object'){
       return res.status(400).json({ error: "Missing 'endpoint' or 'data' in request body or 'data is not valid JSON" })
    }
//wczesniejsza opcja
    // if(!dynamic[endpoint]){
    //     dynamic[endpoint] = [];
    //    // endpoints.push(endpoint);
    // }

    if(dynamic[endpoint]){
       return res.status(409).json({
           error: `Endpoint ${endpoint} already exists`
       });
       // endpoints.push(endpoint);
    }else{
        dynamic[endpoint] = {
            description: description || "",
            data: [],
            lastId: null
        };
    }
    let id = 1;
    //dodanie id oraz danych do stworzonego endpointu
    const newID = {
        id:id,
     //   description: description || "",
        ...data
    }
    dynamic[endpoint].data.push(newID);
    dynamic[endpoint].lastId = id;
    //dynamiczne logowanie endpointow 
    //  if(Object.keys(dynamic).length >0){
    //     Object.entries(dynamic).forEach(([endpoint, data])=>{
    //         console.log(`Endpoint :${endpoint}, data:`, data )
    //     });
    //  }else{
    //     console.log('Empty dynamic');
    //  }
    //zwrotka co stworzone 
    res.json({ 
        endpointName: `${endpoint}`,
        description: description || "",
        message: `Endpoint has been successfully created`,
      //  method: `The method post /${endpoint}, get /${endpoint} , get /${endpoint}/:id , del /${endpoint}/:id `,
        data: dynamic[endpoint]
 });

 //console.log('Endpoints name', endpoints);
 console.log(`${endpoint}`, dynamic[endpoint]);
});

//usuniecie dane endpointu przykladowo usawam caly endpoint test z raportow 
app.delete(`/del/:endpointName`, (req,res)=>{
    const {endpointName} = req.params;
    if(dynamic[endpointName]){
        delete dynamic[endpointName];
        res.json({message: `Successfully del endpoint ${endpointName}`})
    }else{
        res.status(404).json({
            error: `Endpoint ${endpointName} not found`
        });
    }
  
});



function mergeWithBlueprint(data, blueprint) {
    if (Array.isArray(blueprint)) {
      const model = blueprint[0];
      if (Array.isArray(data)) {
        return data.map(item => mergeWithBlueprint(item, model));
      } else {
        return mergeWithBlueprint(data, model);
      }
    }
    let id;
 
    if (typeof blueprint === "object" && blueprint !== null) {
      let newData = {};
      if(data && typeof data === 'object'){
        if(Object.hasOwn(data, "id")){
            id = data.id;
           
            newData.id = id;
        }
    }
      for (const key in blueprint) {
    
          if(Object.hasOwn(blueprint,key)){
          const originalVal = data && Object.hasOwn(data,key) ? data[key] : undefined;
          newData[key] = mergeWithBlueprint(originalVal, blueprint[key]);
        }
      } 
      return newData;
    }
  
   
    return data !== undefined ? data : blueprint;
  }

app.patch(`/upd/:endpointName`, (req,res)=>{

    console.log("Request Body:", req.body);

    const {endpointName} = req.params;
   
    console.log("Dynamic object:", dynamic);
    console.log("Endpoint name:", endpointName);

    if(!dynamic[endpointName]){
        return res.status(404).json({
    error: `Endpoint ${endpointName} not found`
        })
    }
  //  if(validateBody(req.body)){
  //      return res.status(400).json({
   //         error: `Request body is missing or empty `
  //              });
  //  }
   // if(!req.body || Object.keys(req.body).length === 0){
   //     return res.status(400).json({
    //        error: `Request body is missing or empty `
   //             });
  //  }
    const blueprint = Array.isArray(req.body) ? req.body[0] : req.body;

    console.log("Blueprint:", blueprint);

 //   if(!blueprint || typeof blueprint !== 'object' || Array.isArray(blueprint) || Object.keys(blueprint).length === 0){
  //      return res.status(400).json({
  //          error: `Request body is missing or empty `
   //             })
   // }
    if(!validateBody(blueprint)){
        return res.status(400).json({
            error: `Request body is missing or empty `
                });
    }

  //const updatedData = Array.isArray(dynamic[endpointName].data)
 //   ? dynamic[endpointName].data.map(item => mergeWithBlueprint(item, blueprint))
  //  : mergeWithBlueprint(dynamic[endpointName], blueprint);

    const updatedData =  dynamic[endpointName].data.map(item => mergeWithBlueprint(item, blueprint));

  console.log("Updated Data:", updatedData);
  dynamic[endpointName].data = updatedData;

    res.json({
        message: `Endpoint ${endpointName} updated successfully`,
        data: dynamic[endpointName].data
    })
});
  //statusy


const statusy =[{
    path: '/200ok', status: 200, body:{message: "OK"}
},
{
    path: '/201created', status: 201, body:{message: "Created"}
},
{
    path: '/204noContent', status: 204, body: null
},
{
    path: '/400bad-request', status: 400, body:{error : "Bad Request"}
},
{
    path: '/401unauthorized', status: 401, body:{error : "unauthorized"}
},
{
    path: '/403forbidden', status: 403, body:{error : "forbidden"}
},
{ 
    path: '/404not-found', status: 404, body: { error: "not Found" } 
},
{ 
    path: '/500internal-error', status: 500, body: { error: "Internal error" } 
},
{
     path: '/502bad-gateway', status: 502, body: { error: "Bad Gateway" } 
    },
{ 
    path: '/503service-unavailable', status: 503, body: { error: "Service Unavailable" } 
}
];

statusy.forEach(({path, status, body})=>{
    app.get(path, (req,res)=>{
        if(body!==null){
            res.status(status).json(body);
    } else {
      res.sendStatus(status);
    }
})
})



//wszystkie endpointy
app.get(`/dynamic`,(req,res)=>{
    //dynamiczne logowanie endpointow 
    console.log("curr", dynamic);
    if(Object.keys(dynamic).length >0){
     const allEndpoints =   Object.entries(dynamic).map(([endpoint, value]) =>({
         endpoint,
         description: value.description,
         data: value.data,
         count: value.data.length
       }))
       res.json({message: "Avaliable dynamic endpoints:",
        endpoints: allEndpoints})
    }else{
    //    res.status(404).json({error: "Dynamic is empty"});
    res.json({
        message: "No dynamic endpoints available",
        endpoints: []
    })
    }
    
});
//post danych do danego endpointu 
app.post('/:endpoint',(req,res)=>{
    const {endpoint} = req.params;
    if(!dynamic[endpoint]){
     return   res.status(404).json({ error: `Endpoint: ${endpoint} not exist`})
    }
    dynamic[endpoint].lastId++;
       //id++;
    //    Math.max(...dynamic[endpoint]?.data.map(d =>{
    //     return d.id
    //      }))
       const newData = {
           id: dynamic[endpoint].lastId,
           ...req.body
       };
       dynamic[endpoint].data.push(newData);
        console.log(`Request Method: ${req.method} ${req.url}`);
        console.log("body:", req.body);
        res.status(201).json(newData);
   
   
});

//zwrotka wszystkiego z danego endpointu
app.get(`/:endpoint`,(req,res)=>{
    const {endpoint} = req.params;
    if(dynamic[endpoint]){
        res.json({
            description: dynamic[endpoint].description,
            data:dynamic[endpoint].data
        });
        console.log(`Request Method: ${req.method} ${req.url}`);
    }else{
        res.status(404).json({ error: `Endpoint: ${endpoint} not exist`})
    }
   
});


//zwrotka po id z danego endpointu 
app.get(`/:endpoint/:id`, (req,res)=>{
    const {endpoint,id} = req.params;
    if(dynamic[endpoint]){
        
        const parsedID = validateId(id);
        
        if(parsedID === null){
            return res.status(400).json({ error: "Invalid ID format."});
        }
        const data = dynamic[endpoint].data.find(d=>d.id === parsedID);

        data ? res.json({data: data}) : res.status(404).send(`${endpoint} with id ${parsedID} not found`);
        console.log(`Request Method: ${req.method} ${req.url}`);
        console.log('Request Headers:', req.headers);
        req.body ==='' ? '' : console.log('Request Body:', req.body);
        console.log('Response Body:', data);
    }else{
        res.status(404).json({ error: `Endpoint: ${endpoint} not exist`})
    }
});

app.delete(`/:endpoint/:id`,(req,res)=>{
    const {endpoint,id} = req.params;
    if(dynamic[endpoint]){
        //parsowanie id na liczbe
        const parsedID = validateId(id);
        if(parsedID === null){
            return res.status(400).json({ error: "Invalid ID format."});
        }
        //startowa dlugosc 
            const startLength = dynamic[endpoint].data.length;
            dynamic[endpoint].data = dynamic[endpoint].data.filter(e=>e.id !==parsedID);
        //jesli id nie znalezione 
            if(dynamic[endpoint].data.length === startLength){
                return res.status(404).json({ error: `Item with ID: ${id} not found in endpoint: ${endpoint}.` });
            }
            console.log(`Request Method: ${req.method} ${req.url}`);
            //odp gdy usuwasz ladnie 
            return res.json({message: `Item with id ${id} was successfully deleted from endpoint: ${endpoint}`});
        }else{
            res.status(404).json({ error: `Endpoint: ${endpoint} not exist`})
        }
});


    app.put(`/:endpoint/:id`, (req,res)=>{
        const {endpoint,id} = req.params;
        //parsowanie
        //sprawdzenie czy istnieje 
        if(!dynamic[endpoint]){
            return res.status(404).json({ error: `Endpoint: ${endpoint} not exist`})
        }
        const parsedID = validateId(id);
        if(parsedID === null){
            return res.status(400).json({ error: "Invalid ID format."});
        }
        //szukanie elementu 
        const dynamicEnd =  dynamic[endpoint].data.findIndex(e =>e.id === parsedID);
        console.log(dynamicEnd);
        //jesli nie istnieje 
       if(dynamicEnd === -1){
           return res.status(404).json({error: `Item with id: ${id} not found for endpoint ${endpoint}`})
       }
       if(!validateBody(req.body)){
        return res.status(400).json({
            error: `Request body is missing or empty `
                })
       }
    //    if(!req.body || typeof req.body !== 'object' || Array.isArray(req.body) || Object.keys(req.body).length === 0){
    //     return res.status(400).json({
    //         error: `Request body is missing or empty `
    //             })
    //      }
        
       //aktualizacja na podstawie danych body
       dynamic[endpoint].data[dynamicEnd] = {
           //...dynamic[endpoint].data[dynamicEnd],
           ...req.body,
           id: parsedID
       };
       
       console.log(`Request Method: ${req.method} ${req.url}`);

       return res.json({message: `Item with id :${id} in endpoint ${endpoint} has been updated`, updatedItem: dynamic[endpoint].data[dynamicEnd]});

    });

  

// function validateId(id){
//     const parsedID = Number(id);
//     if(!Number.isInteger(parsedID) || parsedID <= 0){
//         //sprawdzenie formatu
//         return null;
//     }
//     return parsedID;
// }

//validateId(null)
/// ifs symulation 

const invoices = new Map();




app.post('/api/invoices', (req,res)=>{
	
	const objkey = crypto.randomBytes(16)
        .toString('hex')
        .toUpperCase();
	
	
	invoices.set(objkey, {
        header: req.body,
        lines: [],
		closed: false,
		InvoiceId: null
    });
	

    console.log('Utworzono fakturę:', objkey);



    return res.status(201).json({
        Objkey: objkey,	
    });


});

app.patch('/api/invoices/:objkey', (req,res)=>{
	
	 const objkey = req.params.objkey;
	 const invoice = invoices.get(objkey);
	 
	 if (!invoice) {
        return res.status(404).json({
            error: 'Nie znaleziono faktury dla Objkey'
        });
    }

   /* if (req.body.ParentObjkey !== objkey) {
        return res.status(400).json({
            error: 'ParentObjkey nie zgadza się z Objkey w URL'
        });
    } */
	 const { PayTermBaseDate, DueDate, PlPayDate } = req.body;
	
	
	if (!PayTermBaseDate || !DueDate || !PlPayDate) {
        return res.status(400).json({
            error: 'Brak wymaganych pól: PayTermBaseDate, DueDate, PlPayDate'
        });
    }
	
	
	invoice.PayTermBaseDate = PayTermBaseDate;
    invoice.DueDate = DueDate;
    invoice.PlPayDate = PlPayDate;
	
	
	console.log('Zaktualizowano pozycję faktury:', objkey);
    console.log(req.body);
	
	
	return res.status(200).json(invoice);
	
});
//3 Add post line
app.post('/api/invoices/:objkey/tax', (req, res) => {

    const objkey = req.params.objkey;
    const invoice = invoices.get(objkey);

    if (!invoice) {
        return res.status(404).json({
            error: 'Nie znaleziono faktury dla Objkey'
        });
    }

    const {
        ParentObjkey,
        Company,
        Creator,
        VatCode,
        DelivTypeId,
        NetCurrAmount,
        VatCurrAmount,
        Identity,
        PartyType,
        CurrCode,
        CurrRate,
        DivFactor,
        VatDomAmount,
        VatPercentage,
        ActualNetCurrAmount,
        ManTaxLiabilityDate
    } = req.body;

    if (ParentObjkey !== objkey) {
        return res.status(400).json({
            error: 'ParentObjkey nie zgadza się z Objkey w URL'
        });
    }

    const requiredFields = [
        'Company',
        'Creator',
        'VatCode',
        'DelivTypeId',
        'NetCurrAmount',
        'VatCurrAmount',
        'Identity',
        'PartyType',
        'CurrCode',
        'CurrRate',
        'DivFactor',
        'VatDomAmount',
        'VatPercentage',
        'ActualNetCurrAmount',
        'ManTaxLiabilityDate'
    ];

    const missingFields = requiredFields.filter(
        field => req.body[field] === undefined ||
                 req.body[field] === null ||
                 req.body[field] === ''
    );

    if (missingFields.length > 0) {
        return res.status(400).json({
            error: 'Brak wymaganych pól',
            fields: missingFields
        });
    }

    // Zapis danych podatkowych do faktury
    if (!invoice.taxLines) {
        invoice.taxLines = [];
    }

	const lineObjkey = crypto.randomBytes(16).toString('hex').toUpperCase();


   const taxLine = {
    Objkey: lineObjkey,
    ParentObjkey,
    Company,
    Creator,
    VatCode,
    DelivTypeId,
    NetCurrAmount,
    VatCurrAmount,
    Identity,
    PartyType,
    CurrCode,
    CurrRate,
    DivFactor,
    VatDomAmount,
    VatPercentage,
    ActualNetCurrAmount,
    ManTaxLiabilityDate
};

    invoice.taxLines.push(taxLine);

    console.log('Dodano dane podatkowe do faktury:', objkey);
    console.log(taxLine);

   return res.status(201).json({
    message: 'Dane podatkowe zostały dodane',
    Objkey: lineObjkey,
    ParentObjkey: objkey,
    taxLine
});
});


//4 Source line

app.post('/api/invoices/sourceLine', (req, res) => {
	
	 
	const objkey = req.body.ParentObjkey;
	
	
    let taxLine = null;
	
	
	for (const invoice of invoices.values()) {

        taxLine = invoice.taxLines?.find(
            line => line.Objkey === objkey
        );

        if (taxLine) {
            break;
        }
    }
	
	if (!taxLine) {
        return res.status(404).json({
            error: 'Nie znaleziono linii faktury dla Objkey'
        });
    }
	
	 const {
        ParentObjkey,
        SourceObjkey,
        ObjCreatedBy,
        Company,
        PackageName,
        CalcBase,
        TransactionDate,
        Identity,
        PartyTypeDb,
        TransactionCurrency,
        DeliveryAddressId,
        AdvanceInvoice,
        TaxValidationType,
        TaxRoundingMethod,
        CurrencyRounding,
        CurrRate,
		TaxCurrRate,
		ParallelCurrRate,
		DivFactor,
		ParallelDivFactor,
		GrossCurrAmount,
		NetCurrAmount,
		TaxCurrAmount,
		NonDedTaxCurrAmount,
		TotalTaxCurrAmount
    } = req.body;
	
	
	if (ParentObjkey !==  SourceObjkey ) {
        return res.status(400).json({
            error: 'ParentObjkey i SourceObjkey musza byc identyczne'
        });
    }
	const requiredFields = [
        'ParentObjkey',
        'SourceObjkey',
        'ObjCreatedBy',
        'Company',
        'PackageName',
        'CalcBase',
        'TransactionDate',
        'Identity',
        'PartyTypeDb',
        'TransactionCurrency',
        'DeliveryAddressId',
        'AdvanceInvoice',
        'TaxValidationType',
        'TaxRoundingMethod',
        'CurrencyRounding',
        'CurrRate',
        'TaxCurrRate',
        'ParallelCurrRate',
        'DivFactor',
        'ParallelDivFactor',
        'GrossCurrAmount',
        'NetCurrAmount',
        'TaxCurrAmount',
        'NonDedTaxCurrAmount',
        'TotalTaxCurrAmount'
    ];
	
	const missingFields = requiredFields.filter(
        field => req.body[field] === undefined ||
                 req.body[field] === null ||
                 req.body[field] === ''
    );

    if (missingFields.length > 0) {
        return res.status(400).json({
            error: 'Brak wymaganych pól',
            fields: missingFields
        });
    }
	
	// Zapis SourceLine przy istniejącej linii
	const etag = crypto.randomUUID();
	
	 console.log('Dodano SourceLine:', objkey);
    console.log(taxLine.sourceLine);
    
	
	taxLine.sourceLine = {
        ...req.body
    };
	
		taxLine.sourceLineEtag = etag;

		res.set('ETag', etag);

    return res.status(201).json({
        message: 'SourceLine została dodana',
        ParentObjkey,
        sourceLine: taxLine.sourceLine,
		'e-tag': etag
    });
	
});


//5 tax item

app.post('/api/invoices/:objkey/taxitem', (req,res) =>{
		const objkey = req.params.objkey;
		
		let taxLine = null;

    // Szukanie SourceLine po Objkey
    for (const invoice of invoices.values()) {
        taxLine = invoice.taxLines?.find(
            line => line.Objkey === objkey
        );

        if (taxLine?.sourceLine) {
            break;
        }

        taxLine = null;
    }

    if (!taxLine) {
        return res.status(404).json({
            error: 'Nie znaleziono SourceLine dla Objkey'
        });
    }
		
		
		const {
        ParentObjkey,
        Company,
        TaxCode,
        TaxPercentage,
        TaxPercentageEditable,
        TaxBaseCurrAmountEditable,
        TaxCurrAmount,
        TaxType,
        TaxDomAmount,
        TaxParallelAmount,
        TaxBaseCurrAmount,
        TaxBaseDomAmount,
        TaxBaseParallelAmount 
    } = req.body;

	const requiredFields = [
    'ParentObjkey',
    'Company',
    'TaxCode',
    'TaxPercentage',
    'TaxPercentageEditable',
    'TaxBaseCurrAmountEditable',
    'TaxCurrAmount',
    'TaxType',
    'TaxDomAmount',
    'TaxParallelAmount',
    'TaxBaseCurrAmount',
    'TaxBaseDomAmount',
    'TaxBaseParallelAmount'
];
	const missingFields = requiredFields.filter(
        field => req.body[field] === undefined ||
                 req.body[field] === null ||
                 req.body[field] === ''
    );

    if (missingFields.length > 0) {
        return res.status(400).json({
            error: 'Brak wymaganych pól',
            fields: missingFields
        });
    }
	
	if (ParentObjkey !== objkey) {
        return res.status(400).json({
            error: 'ParentObjkey musi być identyczny z Objkey'
        });
    }

    // Zapis Tax Item
    if (!taxLine.sourceLine.taxItems) {
        taxLine.sourceLine.taxItems = [];
    }

    const taxItem = {
        ...req.body,
        Objkey: crypto.randomUUID()
    };

    taxLine.sourceLine.taxItems.push(taxItem);

    console.log('Dodano Tax Item:', taxItem);
	

	
	 return res.status(201).json({
        message: 'Tax Item został dodany',
		ParentObjkey,
		taxItem
    });
});

//6 tax item summary

app.post('/api/invoices/:objkey/taxSummary', (req,res) =>{
	const objkey = req.params.objkey;


	let taxLine = null;

    // Szukanie SourceLine po Objkey
    for (const invoice of invoices.values()) {
        taxLine = invoice.taxLines?.find(
            line => line.Objkey === objkey
        );

        if (taxLine?.sourceLine) {
            break;
        }

        taxLine = null;
    }

    if (!taxLine) {
        return res.status(404).json({
            error: 'Nie znaleziono SourceLine dla Objkey'
        });
    }

	
	const requiredFields = [
    'ParentObjkey',
    'ObjCreatedBy',
    'GrossCurrAmount',
    'NetCurrAmount',
    'VatCurrAmount',
    'NonDedCurrAmount',
    'TotalTaxCurrAmount',
    'CostCurrAmount'
    
];
	const missingFields = requiredFields.filter(
        field => req.body[field] === undefined ||
                 req.body[field] === null ||
                 req.body[field] === ''
    );

    if (missingFields.length > 0) {
        return res.status(400).json({
            error: 'Brak wymaganych pól',
            fields: missingFields
        });
    }
	
	taxLine.taxItemSummary  = {
        ...req.body
    };
	
	
	
	
	return res.status(201).json({
        message: 'Tax Item summary dodany',
		taxItemSummary: taxLine.taxItemSummary
    });
});

//  7.VirtualSourceLineToSave
app.post('/api/invoices/:objkey/VirtualSourceLineToSave', (req, res) => {
	const objkey = req.params.objkey;

	const ifMatch = req.get('If-Match')?.replace(/^"|"$/g, '')
    .replace(/\\"/g, '');
		
	
	console.log({
    url: req.originalUrl,
    ifMatch: JSON.stringify(req.get('If-Match')),
    rawHeaders: req.rawHeaders
});
	

	let taxLine = null;

    // Szukanie SourceLine po Objkey
    for (const invoice of invoices.values()) {
        taxLine = invoice.taxLines?.find(
            line => line.Objkey === objkey
        );

        if (taxLine?.sourceLine) {
            break;
        }

        taxLine = null;
    }

    if (!taxLine) {
        return res.status(404).json({
            error: 'Nie znaleziono SourceLine dla Objkey'
        });
    }
	if (!ifMatch) {
    return res.status(428).json({
        error: 'Brak wymaganego nagłówka If-Match'
    });
	}
	
	if (ifMatch !== taxLine.sourceLineEtag) {
    return res.status(412).json({
        error: 'ETag nie jest zgodny'
    });
}
	
	if(Object.keys(req.body).length !== 0){
	return res.status(400).json({
            error: 'Body musi być pustym obiektem'
        
        });
	}

	
	return res.status(201).json({
        message: 'Tax Item summary  saved'
	
    });
})


//8. post line

app.post('/api/invoices/:objkey/lines', (req, res) => {

    const objkey = req.params.objkey;
    const invoice = invoices.get(objkey);

    if (!invoice) {
        return res.status(404).json({
            error: 'Nie znaleziono faktury dla Objkey'
        });
    }

    if (req.body.ParentObjkey !== objkey) {
        return res.status(400).json({
            error: 'ParentObjkey nie zgadza się z Objkey w URL'
        });
    }

    invoice.lines.push(req.body);

    console.log('Dodano pozycję do faktury:', objkey);
    console.log(req.body);

    return res.status(201).json({
        success: true,
        ParentObjkey: objkey
    });
});

//REST na dekretacje faktury i otrzymanie TYPu i NR PK  11. Post invoice 

app.post('/api/invoices/posting', (req, res) => {

    
	const requiredFields = [
    'Company',
    'InvoiceId',
    'Identity',
    'SeriesId',
    'InvoiceNo',
    'VoucherDate',
    'UserGroup',
    'VoucherType',
	'AccountingYear',
	'AuthorizeForPay'  
];


	const missingFields = requiredFields.filter(
        field => req.body[field] === undefined ||
                 req.body[field] === null ||
                 req.body[field] === ''
    );

    if (missingFields.length > 0) {
        return res.status(400).json({
            error: 'Brak wymaganych pól',
            fields: missingFields
        });
    }
	
	const invoice = [...invoices.values()].find(
    inv => String(inv.InvoiceId) === String(req.body.InvoiceId)
	);

	if (!invoice) {
    return res.status(404).json({
        error: 'Nie znaleziono faktury dla podanego InvoiceId'
    });
}

    console.log('Dekretacja faktury:', req.body);

    // Symulacja wygenerowania numeru PK
    const voucherNo = Math.floor(10000 + Math.random() * 90000);

    return res.status(200).json({
    VoucherType: req.body.VoucherType,
    VoucherNo: voucherNo
});
});


// Pobranie faktury wraz z pozycjami
app.get('/api/invoices/:objkey', (req, res) => {

    const objkey = req.params.objkey;
    const invoice = invoices.get(objkey);

    if (!invoice) {
        return res.status(404).json({
            error: 'Nie znaleziono faktury dla Objkey'
        });
    }

    return res.status(200).json({
        Objkey: objkey,
        ...invoice
    });
});






// 9. Zamknięcie faktury
app.post('/api/invoices/close', (req, res) => {

    const { Objkey, Identity, UpdateHeader } = req.body;

    // Sprawdzenie, czy faktura istnieje
    const invoice = invoices.get(Objkey);

    if (!invoice) {
        return res.status(404).json({
            error: 'Nie znaleziono faktury dla Objkey'
        });
    }

    if (UpdateHeader !== true) {
        return res.status(400).json({
            error: 'UpdateHeader musi mieć wartość true'
        });
    }

    // Symulacja nadania InvoiceId
    const invoiceId = Math.floor(90000 + Math.random() * 10000);

    invoice.InvoiceId = invoiceId;
    invoice.closed = true;

    console.log('Zamknięto fakturę:', Objkey);
    console.log('InvoiceId:', invoiceId);

    return res.status(200).json({
        value: invoiceId
    });
});

/// 10.Invoice Person Custom
app.patch('/api/invoices/:invoiceId/person', (req, res) => {
		
		 const invoiceId = req.params.invoiceId;
		 
		  const invoice = [...invoices.values()].find(
		  inv => String(inv.InvoiceId) === invoiceId);
		  
		  if (!invoice) {
        return res.status(404).json({
            error: 'Nie znaleziono faktury dla invoiceId'
        });
    }
	
	const { Cf_Invoice_Person } = req.body;
	
	
	if (!Cf_Invoice_Person) {
        return res.status(400).json({
            error: 'Brak wymaganych pól: Cf_Invoice_Person'
        });
    }
	
	invoice.Cf_Invoice_Person = Cf_Invoice_Person;
   
		   return res.status(200).json({
			message: "Person updated",
			invoice
    });
		 
});


//Cancel invoice 

app.post('/api/cancelInvoice/:invoiceId',(req,res)=>{
	
	const invoiceId = req.params.invoiceId;

	const ifMatch = req.get('If-Match')?.replace(/^"|"$/g, '')
    .replace(/\\"/g, '');
		
	
	console.log({
    url: req.originalUrl,
    ifMatch: JSON.stringify(req.get('If-Match')),
    rawHeaders: req.rawHeaders
});
	 const invoice = [...invoices.values()].find(
		  inv => String(inv.InvoiceId) === invoiceId);
		  
		  if (!invoice) {
        return res.status(404).json({
            error: 'Nie znaleziono faktury dla invoiceId'
        });
    }
	
	if (!ifMatch) {
    return res.status(428).json({
        error: 'Brak wymaganego nagłówka If-Match'
    });
	}
	
	if (ifMatch !== invoice.taxLines?.[0]?.sourceLineEtag) {
    return res.status(412).json({
        error: 'ETag nie jest zgodny'
    });
}
	
	if(req.body && Object.keys(req.body).length !== 0){
	return res.status(400).json({
            error: 'Body musi być pustym obiektem'
        
        });
	}
			invoice.Status = 'Canceled';
		  return res.status(200).json({
			message: "Invoice canceled"
    });
});


//Clear virtual invoice 
app.post('/api/clearInvoice/:objKey',(req,res)=>{
	
	const objKey = req.params.objKey;
	
	const invoice = invoices.get(objKey);
	   
	   
	    if (!invoice) {
        return res.status(404).json({
            error: 'Nie znaleziono faktury dla Objkey'
        });
    }
	   
	  invoices.delete(objKey);

    return res.status(200).json({
        message: "Invoice cleared"
    });
	
});

app.get('/api/download.zip', (req, res) => {
    const files = [
      { name: 'binTest.pdf', path: path.join(__dirname, 'file', 'binTest.pdf') },
      { name: 'testkk.pdf',   path: path.join(__dirname, 'file', 'testkk.pdf') }
    ];
  
      for(const f of files){
          if(!fs.existsSync(f.path)){
              return res.status(404).send(`Brak pliku: ${f.name} path: ${f.path}`);
      }
      }
  
  
  
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="attachments.zip"');
  
    const archive = archiver('zip', {
        zlib: {
            level: 9 
            } 
            });
    archive.pipe(res);
    files.forEach(f => archive.file(f.path, { name: f.name }));
   const ddd = archive.finalize();
    res.send(ddd);
    });


    app.post("/places/autocomplete", (req, res) => {

        //console.log("Request:");
        
        //console.log(JSON.stringify(req.body, null, 2));
        
         const input = (req.body.input || "").toLowerCase();
        
         
        
        if (input.includes("münchen") || input.includes("nabas")) {
        
        return res.json({
        
        suggestions: [
        
        {
        
        placePrediction: {
        
        place: "places/EjVHcm_Dny10YWhcy1TdHJhw59ILCBNw7xuY2hlbi1Ud...",
        
        placeId: "EjVHcm_Dny10YWhcy1TdHJhw59ILCBNw7xuY2hlbi1Ud...",
        
        text: {
        
        text: "Groß-Nabas-Straße, München-Trudering-Riem, Germany"
        
        }
        
        }
        
        }
        
        ]
        
        });
        }
        return res.json({suggestions:[]
        });
        
         
        });
        


    app.listen(port, "0.0.0.0", () => {
        console.log(`App working at http://localhost:${port} and http://192.168.0.50:${port}`);
    });




  



        
        
  