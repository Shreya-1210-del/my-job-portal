import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { handleError } from "../utils/handleError.js";

const ALLOWED_STATUSES = ["pending", "accepted", "rejected"];

export const applyJob = async (req, res) => {
    try {
        const userId = req.id;
        const jobId = req.params.id;
        if (!jobId) {
            return res.status(400).json({
                message: "Job id is required.",
                success: false,
            });
        }

        // check if the job exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false,
            });
        }

        // check if the user has already applied
        const existingApplication = await Application.findOne({
            job: jobId,
            applicant: userId,
        });
        if (existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this jobs",
                success: false,
            });
        }

        const newApplication = await Application.create({
            job: jobId,
            applicant: userId,
        });

        job.applications.push(newApplication._id);
        await job.save();

        return res.status(201).json({
            message: "Job applied successfully.",
            success: true,
        });
    } catch (error) {
        return handleError(res, error, "Apply job");
    }
};

export const getAppliedJobs = async (req, res) => {
    try {
        const application = await Application.find({ applicant: req.id })
            .sort({ createdAt: -1 })
            .populate({
                path: "job",
                options: { sort: { createdAt: -1 } },
                populate: {
                    path: "company",
                    options: { sort: { createdAt: -1 } },
                },
            });

        return res.status(200).json({ application, success: true });
    } catch (error) {
        return handleError(res, error, "Get applied jobs");
    }
};

// recruiter sees who applied to their job
export const getApplicants = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate({
            path: "applications",
            options: { sort: { createdAt: -1 } },
            populate: { path: "applicant" },
        });
        if (!job) {
            return res.status(404).json({
                message: "Job not found.",
                success: false,
            });
        }
        // only the recruiter who posted the job can see its applicants
        if (String(job.created_by) !== String(req.id)) {
            return res.status(403).json({
                message: "Not allowed.",
                success: false,
            });
        }
        return res.status(200).json({ job, success: true });
    } catch (error) {
        return handleError(res, error, "Get applicants");
    }
};

export const updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const applicationId = req.params.id;

        if (!status) {
            return res.status(400).json({
                message: "status is required",
                success: false,
            });
        }
        const newStatus = String(status).toLowerCase();
        if (!ALLOWED_STATUSES.includes(newStatus)) {
            return res.status(400).json({
                message: "Invalid status.",
                success: false,
            });
        }

        const application = await Application.findById(applicationId).populate("job");
        if (!application) {
            return res.status(404).json({
                message: "Application not found.",
                success: false,
            });
        }
        // only the recruiter who posted the job can change the status
        if (String(application.job?.created_by) !== String(req.id)) {
            return res.status(403).json({
                message: "Not allowed.",
                success: false,
            });
        }

        application.status = newStatus;
        await application.save();

        return res.status(200).json({
            message: "Status updated successfully.",
            success: true,
        });
    } catch (error) {
        return handleError(res, error, "Update status");
    }
};
