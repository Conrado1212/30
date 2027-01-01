function validateBody(body){
    if(!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0){
        return false;
    }
        return true;
    
}

module.exports = validateBody;