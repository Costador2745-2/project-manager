const projectService = require("../services/projectService");

function getProjects(req, res)
{
    return res.status(200).json(projectService.projects);
}

function getProjectById(req, res)
{
    const urlID = Number(req.params.id);
        if(!Number.isInteger(urlID) || urlID <=0)
        {
            return res.status(400).json({
                message: "Id inserido invalido, digite um numero maior que 0."
            });
        }
    
        for(let i = 0; i < projectService.projects.length; i++)
        {
            if(projectService.projects[i].id === urlID)
            {
                return res.status(200).json(projectService.projects[i]);
            }
        }
        return res.status(404).json({
            message: "Id não encontrado na lista de projetos."
        });
}

function createProject(req, res)
{
    if(typeof req.body.name !== "string" || req.body.name.trim() === "")
    {
        return res.status(400).json({
        message: "Nome de projeto invalido."
        });
    }
    else
    {
        const newProject = 
        {
            id: projectService.getNextProjectId(),
            name: req.body.name.trim()
        };
        projectService.projects.push(newProject)
            
        return res.status(201).json(newProject);
    }
}

function updateProject(req, res)
{
    const urlID = Number(req.params.id);
    
        if(!Number.isInteger(urlID) || urlID <=0)
        {
            return res.status(400).json({
                message: "Id inserido invalido, digite um numero maior que 0."
            });
        }
        if(typeof req.body.name !== "string" || req.body.name.trim() === "")
        {
            return res.status(400).json({
                message: "Nome de projeto inserido invalido."
            });
        }
    
        for(let i = 0; i < projectService.projects.length; i++)
        {
            if(projectService.projects[i].id === urlID)
            {
                projectService.projects[i].name = req.body.name.trim();
                return res.status(200).json(projectService.projects[i])
            }
        }
        return res.status(404).json({
            message: "Id não encontrado na lista de projetos."
        });
}

function deleteProject(req, res)
{
    const urlID = Number(req.params.id);
    
        if(!Number.isInteger(urlID) || urlID <=0)
        {
            return res.status(400).json({
                message: "Id inserido invalido, digite um numero maior que 0."
            });
        }
        for(let i = 0; i < projectService.projects.length; i++)
        {
            if(projectService.projects[i].id === urlID)
            {
                projectService.projects.splice(i,1)
                return res.status(200).json({
                    message: "Objeto removido com sucesso."
                })
            }
        }
        return res.status(404).json({
            message: "Id não encontrado na lista de projetos."
        });
}

module.exports = {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};