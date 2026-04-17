import Church from "../models/church";
import User from "../models/user";
import AppError from "../utils/app-error";
import catchAsync from "../utils/catch-async";
import validator from "validator";
import { hashPin } from "../utils/hash-password";
import xss from "xss";

export const addMemberToChurch = catchAsync(async (req: any, res, next) => {
  const { fullName, email, phone, category, password } = req.body;

  if (!fullName || !email)
    return next(new AppError("Name and email is required", 400));

  if (!validator.isEmail(email))
    return next(new AppError("Invalid email format", 400));

  if (!password) return next(new AppError("Password is required", 400));

  if (password.length < 8)
    return next(new AppError("Password cannot be less than 8 characters", 400));

  const church = await Church.findById(req.user.churchId);
  if (!church) return next(new AppError("Church not found", 404));

  if (String(church.adminId) !== String(req.user._id))
    return next(new AppError("You are not authorized to add member", 401));

  const memberExists = await User.findOne({ email });
  if (memberExists?.churchId)
    return next(new AppError("Member already belongs to a church", 400));
  if (memberExists) {
    const memberInChurch = church.members?.find(
      (el) => String(el) === String(memberExists._id),
    );

    if (String(memberInChurch) && String(memberInChurch) !== "undefined")
      return next(new AppError("Member is already in the church", 400));

    church.members?.push(memberExists._id);
    await church.save();

    return res.status(200).json({
      message: "member added",
    });
  }

  const hashedPassword = await hashPin(password);
  const member = await User.create({
    fullName: xss(fullName),
    email,
    phone: phone ? xss(phone) : "",
    category: category ? xss(category) : "",
    password: hashedPassword,
    role: "member",
    churchId: church._id,
  });

  church.members?.push(member._id);
  await church.save();

  return res.status(200).json({
    message: "new member added",
  });
});

export const getMembers = catchAsync(async (req: any, res, next) => {
  const church = await Church.findById(req.user.churchId).populate("members");
  if (!church) return next(new AppError("Church not found", 404));
  const members = church.members;

  return res.status(200).json({
    message: "members retrieved",
    data: members,
  });
});
