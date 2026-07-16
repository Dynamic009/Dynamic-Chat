const bcrypt = require("bcrypt");

const password = "abc123@";

bcrypt.hash(password, 10, (err, hash) => {

    if (err) {
        console.log(err);
        return;
    }

    console.log(hash);

});