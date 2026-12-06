//every function returns a tuple. First one is error code, 0 on success, 1 on failure. second value is error code. Third value is error message in Connorspeak. Vic, if you're reading this, you're gonna have to make the error translator. If there's a success, it goes 0, result.

const db=require("./databaseLayer")
const {
    validateAccount, validateOptionalIds, validateTaskFields, validateCategoryFields,
    validateBoardTerm, validateRollover, validateReportDates
}=require("./server/validation")

// APPLICATION ERRORS
//  1 — 400 — Missing a required parameter
//  2 — 400 — None of the required alternatives were supplied
//  3 — 400 — Mutually exclusive parameters were supplied together
//  4 — 403 — Insufficient permission
//  5 — 400 — Invalid request or parameter value
//  6 — 400 — Parameter has the wrong type

// API ERRORS
//  7 — 401 — Login required. No usable Bearer header was supplied.
//  8 — 401 — Invalid login token. Parsing or verification failed.
//  9 — 400 — Invalid ID in the URL path
// 10 — 500 — Unexpected server error

const authorizationLevels = new Set(["N", "R", "W", "A", "O"])

async function createTask({intUserID, strName, enumPrio, strTaskDesc=null, dateDueDate=null, intCategoryID=null, enumTab}){ //create task, assign to status
    const paramTest=checkTypes([[intUserID, "number", "intUserID"],[strName, "string", "strName"],[enumPrio, "string", "enumPrio"],[enumTab, "string", "enumTab"]])
    if(paramTest[0]==1) return paramTest

    const invalidTask=validateTaskFields(strName, enumPrio, strTaskDesc, dateDueDate, intCategoryID)
    if (invalidTask) return invalidTask

    const invalidBoard=validateBoardTerm(enumTab)
    if (invalidBoard) return invalidBoard

    return await db.dbCreateTask(intUserID, strName, enumPrio, strTaskDesc, dateDueDate, intCategoryID, enumTab)
}


async function viewBoards({intUserID}){//return each board the user has read rights to, each board has tabs, tabs have tasks. 
    const paramTest = checkTypes([[intUserID, "number", "intUserID"]])
    if(paramTest[0]==1) return paramTest

    return await db.dbViewBoards(intUserID)
}


async function moveTask({intUserID, intTaskID, intDestTabID=null, intDestCategoryID=null}){//move to the board. We're going to have to do logging for snapshots.
    const paramTest = checkTypes([[intUserID, "number", "intUserID"], [intTaskID, "number", "intTaskID"]])
    if(paramTest[0]==1) return paramTest

    const invalidDestination=validateOptionalIds(intDestTabID, intDestCategoryID)
    if (invalidDestination) return invalidDestination

    if(intDestTabID==null && intDestCategoryID==null){
        return [1, 2, "Need either a destination tab or a category."]
    }

    return await db.dbMoveTask(intUserID, intTaskID, intDestTabID, intDestCategoryID)
}


async function editTask({intUserID, intTaskID, strNewName, enumNewPrio, strNewDesc, dateNewDueDate, intNewCategoryID}){//edit Tasks might have to log for snapshots
    const paramTest = checkTypes([[intUserID, "number", "intUserID"], [intTaskID, "number", "intTaskID"]])
    if(paramTest[0]==1) return paramTest

    const invalidTask=validateTaskFields(strNewName, enumNewPrio, strNewDesc, dateNewDueDate, intNewCategoryID)
    if (invalidTask) return invalidTask

    return await db.dbEditTask(intUserID, intTaskID, strNewName, enumNewPrio, strNewDesc, dateNewDueDate, intNewCategoryID)
}


async function deleteTask({intUserID, intTaskID}){//delete a task
    const paramTest = checkTypes([[intUserID, "number", "intUserID"], [intTaskID, "number", "intTaskID"]])
    if(paramTest[0]==1) return paramTest

    return await db.dbDeleteTask(intUserID, intTaskID)
}


async function createAccount({strUsername, strEmail, strPassword}){//create a new account
    const paramTest = checkTypes([[strUsername, "string", "strUsername"], [strEmail, "string", "strEmail"], [strPassword, "string", "strPassword"]])
    if(paramTest[0]==1) return paramTest

    const invalidAccount=validateAccount(strUsername, strEmail, strPassword)
    if (invalidAccount) return invalidAccount

    const accountCreation=await db.createAccount(strUsername, strEmail, strPassword)
    if(accountCreation[0]==1){
        return accountCreation
    }
    return await db.login(strUsername, strEmail, strPassword)
}


async function login({strUsername=null, strEmail=null, strPassword}){//logs in. Returns userID.
    if(strUsername==null && strEmail==null){
        return [1,2,"No email or username so no identification of account possible."]
    }

    const paramTest = checkTypes([[strPassword, "string", "strPassword"]])
    if(paramTest[0]==1) return paramTest

    return await db.login(strUsername, strEmail, strPassword)
}

async function logout({intUserToken}){
    const paramTest = checkTypes([[intUserToken, "number", "intUserToken"]])
    if(paramTest[0]==1) return paramTest
    return await db.logout(intUserToken)
}


async function viewCategories({intUserID}){//returns all categories user has read access to
    const paramTest = checkTypes([[intUserID, "number", "intUserID"]])
    if(paramTest[0]==1) return paramTest

    return await db.viewCategories(intUserID)
}


async function addCategory({intUserID, strCategoryName, strColor}){//create a category
    const paramTest = checkTypes([[intUserID, "number", "intUserID"], [strCategoryName, "string", "strCategoryName"], [strColor, "string", "strColor"]])
    if(paramTest[0]==1) return paramTest

    const invalidCategory=validateCategoryFields(strCategoryName, strColor)
    if (invalidCategory) return invalidCategory

    return await db.addCategories(intUserID, strCategoryName, strColor)
}


async function editCategory({intUserID, intCategoryID, strColor=null, strNewName=null}){//edit a category
    const paramTest = checkTypes([[intUserID, "number", "intUserID"], [intCategoryID, "number", "intCategoryID"]])
    if(paramTest[0]==1) return paramTest

    const invalidCategory=validateCategoryFields(strNewName, strColor)
    if (invalidCategory) return invalidCategory

    return await db.editCategories(intUserID, intCategoryID, strColor, strNewName)
}


async function deleteCategory({intUserID, intCategoryID}){//delete a category
    const paramTest = checkTypes([[intUserID, "number", "intUserID"], [intCategoryID, "number", "intCategoryID"]])
    if(paramTest[0]==1) return paramTest

    return await db.deleteCategories(intUserID, intCategoryID)
}


async function rollOver({intUserID, enumOldBoard, enumNewBoard}){
    const paramTest = checkTypes([[intUserID, "number", "intUserID"], [enumOldBoard, "string", "enumOldBoard"], [enumNewBoard, "string", "enumNewBoard"]])
    if(paramTest[0]==1) return paramTest

    const invalidRollover=validateRollover(enumOldBoard, enumNewBoard)
    if (invalidRollover) return invalidRollover

    return await db.rollOver(intUserID, enumOldBoard, enumNewBoard)
}


async function generateProgressReport({intUserID, dateStartDate, dateEndDate}){//generates a progress report
    const paramTest = checkTypes([[intUserID, "number", "intUserID"], [dateStartDate, "string", "dateStartDate"], [dateEndDate, "string", "dateEndDate"]])
    if(paramTest[0]==1) return paramTest

    const invalidDates=validateReportDates(dateStartDate, dateEndDate)
    if (invalidDates) return invalidDates

    return await db.generateProgressReport(intUserID, dateStartDate, dateEndDate)
}


async function getAuthorizationLevel({intUserID, intCategoryID}){//gets the read vs write level access of a user and a category. "N"=no access, "R"=read only, "W"=write
    const paramTest = checkTypes([[intUserID, "number", "intUserID"], [intCategoryID, "number", "intCategoryID"]])
    if(paramTest[0]==1) return paramTest

    return await db.getAuthorizationLevelByCategory(intUserID, intCategoryID)
}


async function updateAuthorizationLevel({intAuthorizerID, intCollaboratorID, enumAuthorizationLevel, intCategoryID}){//Takes the owner/rights distributor of the categories user ID for verification, the collaborators user ID and updates auth.
    const paramTest = checkTypes([[intAuthorizerID, "number", "intAuthorizerID"], [intCollaboratorID, "number", "intCollaboratorID"], [enumAuthorizationLevel, "string", "enumAuthorizationLevel"], [intCategoryID, "number", "intCategoryID"]])
    if(paramTest[0]==1) return paramTest

    if(!authorizationLevels.has(enumAuthorizationLevel)){
        return[1, 5, "Auth level invalid (input is nonsense, like saying 'I have authLevel LEAGUEPLAYER' or some such, instead of A, W, etc.)"]
    }

    return await db.updateAuthorizationLevel(intAuthorizerID, intCollaboratorID, enumAuthorizationLevel, intCategoryID)
}

async function getTopTenUsernamesByUsernameStart({strUsernameStart}){
    const paramTest = checkTypes([[strUsernameStart, "string", "strUsernameStart"]])
    if(paramTest[0]==1) return paramTest

    return await db.getTopTenUsernamesByUsernameStart(strUsernameStart)
}

async function getUserIDByUsername({strUsername}){
    const paramTest = checkTypes([[strUsername, "string", "strUsername"]])
    if(paramTest[0]==1) return paramTest

    return await db.getUserIDByUsername(strUsername)

}

async function getUserIDEmailAndUsernameByToken({intUserToken}){
    const paramTest = checkTypes([[intUserToken, "number", "intUserToken"]])
    if(paramTest[0]==1) return paramTest

    return await db.getUserIDEmailAndUsernameByToken(intUserToken)
}

//THESE ONES ARE FOR ME, not directly accessible via API

function checkTypes(listOfParams){
    for (let i = 0; i < listOfParams.length; i++) {
        if(listOfParams[i][0]==undefined){
            return [1,1,"Missing parameter "+String(i)]
        }
        if(typeof listOfParams[i][0]!=listOfParams[i][1]){
            return [1,6,"Wrong type of "+listOfParams[i][2]+", expected "+String(listOfParams[i][1])]
        }
    }
    return [0]
}


module.exports = {
    createTask,
    viewBoards,
    moveTask,
    editTask,
    deleteTask,
    createAccount,
    login,
    logout,
    viewCategories,
    addCategory,
    editCategory,
    deleteCategory,
    rollOver,
    generateProgressReport,
    getAuthorizationLevel,
    updateAuthorizationLevel,
    getTopTenUsernamesByUsernameStart,
    getUserIDByUsername,
    getUserIDEmailAndUsernameByToken
}
