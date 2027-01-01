function validateId(id){
    const parsedID = Number(id);
    if(!Number.isInteger(parsedID) || parsedID <= 0){
        //sprawdzenie formatu
        return null;
    }
    return parsedID;
}

module.exports = validateId;