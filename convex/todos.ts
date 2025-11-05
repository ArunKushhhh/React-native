import { mutation, query } from "./_generated/server"
import { ConvexError, v } from "convex/values"

export const getTodos = query({
    // no arguments needed to get all todos
    args: {},
    
    // handler to fetch all todos from the database
    handler: async (ctx) => {
        return await ctx.db.query("todos").order("desc").collect()
    }
})

export const addTodo = mutation({
    // text is the only argument needed to add a todo
    args: { text: v.string() },
    handler: async (ctx, args) => {
        // insert a new todo in the todos table
        const todoId = await ctx.db.insert("todos", {
            text: args.text,
            isCompleted: false,
        });

        // return the id of the newly created todo
        return todoId;
    }
})

export const toggleTodo = mutation({
    // we use id to identify which todo to toggle
    args: {
        id: v.id("todos"),
    },
    handler: async (ctx, args) => {
        // get the todo from the db using the id
        const todo = await ctx.db.get(args.id);
        // if todo with that id is not found, throw error
        if (!todo) {
            throw new ConvexError("Todo not found");
        }

        // if found, toggle the isCompleted field of that todo
        await ctx.db.patch(args.id, {
            isCompleted: !todo.isCompleted,
        });
    }
})

export const deleteTodo = mutation({
    // here we use id to identify which todo to delete
    args: {
        id: v.id("todos"),
    },
    handler: async (ctx, args) => {
        // delete the selected todo using its id
        await ctx.db.delete(args.id);
    }
})

export const updateTodo = mutation({
    // define the arguments the mutation takes
    // the id of the todo to be updated
    // the text that is to be updates
    args: {
        id: v.id("todos"),
        text: v.string(),
    },
    handler: async (ctx, args) => {
        // get the todo from the db using the id
        const todo = await ctx.db.get(args.id);
        // if todo with that id is not found, throw error
        if (!todo) {
            throw new ConvexError("Todo not found");
        }
        // if found, update the text field of that todo
        await ctx.db.patch(args.id, {
            text: args.text,
        });
    }
})

export const clearAllTodos = mutation({
    handler: async (ctx) => {
        //get all todos
        const allTodos = await ctx.db.query("todos").collect();
        //iterate one by one and delete that particular todo
        for (const todo of allTodos) {
            await ctx.db.delete(todo._id);
        }

        //return number of deleted todos
        return {deletedCount: allTodos.length};
    }
})