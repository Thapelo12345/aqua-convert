import { Schema } from "mongoose";
import mongoose from "mongoose";

const userSchema = new Schema({
  image: String, // this will be stored in imagekit ot get from facebook or google
  name: String,
  email: String,
  historyItems: [
  {
historyName: String,
historyType: { type: String, default: null },
historyDate: String,
historyTime: String,
historyDayPeriod: String,
},
  ],
}, 

{ 
  collection: 'user', // Forces Mongoose to look in Better Auth's 'user' collection
  timestamps: true    // Optional: matches Better Auth's createdAt/updatedAt fields
}
);

const commentSchema = new Schema({
ownerAvatar: String,
ownerId: String,
ownerName: String,
createdDate: String,
expireDate: { 
    type: Date, 
    expires: 0 // Automatically deletes the comment once this date/time passes
  },
commentMessage: String,
},
)

const User = mongoose.models.User || mongoose.model("User", userSchema)
const Comment = mongoose.models.Comment || mongoose.model("Comment", commentSchema)

export { User, Comment }