import { Job } from "../models/job.model.js";
import { handleError } from "../utils/handleError.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// recruiter posts a job
export const postJob = async (req, res) => {
    try {
        const { title, description, requirements, salary, location, jobType, experience, position, companyId } = req.body;
        const userId = req.id;

        if (!title || !description || !requirements || !salary || !location || !jobType || !experience || !position || !companyId) {
            return res.status(400).json({
                message: "Something is missing.",
                success: false,
            });
        }
        const job = await Job.create({
            title,
            description,
            requirements: requirements
                .split(",")
                .map((r) => r.trim())
                .filter(Boolean),
            salary: Number(salary),
            location,
            jobType,
            experienceLevel: experience,
            position,
            company: companyId,
            created_by: userId,
        });
        return res.status(201).json({
            message: "New job created successfully.",
            job,
            success: true,
        });
    } catch (error) {
        return handleError(res, error, "Post job");
    }
};

// for students
export const getAllJobs = async (req, res) => {
    try {
        // escape user input so it can't be used as a regex attack
        const keyword = escapeRegex(String(req.query.keyword || ""));
        const query = {
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
            ],
        };
        const jobs = await Job.find(query)
            .populate({ path: "company" })
            .sort({ createdAt: -1 });

        return res.status(200).json({ jobs, success: true });
    } catch (error) {
        return handleError(res, error, "Get all jobs");
    }
};

// for students
export const getJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate({
            path: "applications",
        });
        if (!job) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false,
            });
        }
        return res.status(200).json({ job, success: true });
    } catch (error) {
        return handleError(res, error, "Get job");
    }
};

// jobs created so far by the logged-in recruiter
export const getAdminJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ created_by: req.id })
            .populate({ path: "company" })
            .sort({ createdAt: -1 });

        return res.status(200).json({ jobs, success: true });
    } catch (error) {
        return handleError(res, error, "Get admin jobs");
    }
};
