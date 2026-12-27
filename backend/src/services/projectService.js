const projects = [];
let nextProjectId = 1;

module.exports = {
    projects,
    getNextProjectId: () => nextProjectId++
};