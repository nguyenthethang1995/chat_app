import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState, useCallback } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";
import UserImageProfile from "./UserImageProfile";

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedGroupChat,
    subscribeToGroupChat,
    unsubscribeFromGroupChat,
  } = useChatStore();
  const { authUser, userList } = useAuthStore();
  const messageEndRef = useRef(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [nextCursor, setNextCursor] = useState(select);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [previousCursor, setPreviousCursor] = useState(null);
  const observer = useRef(null);
  const loaderRef = useRef(null);
  

  useEffect(() => {
    setNextCursor(messages.at(-1)?.id || null);
    setPreviousCursor(messages[0]?.id || null);
  }, [messages]);

  const loadMoreMessages = useCallback(async (direction) => {
    if (isMessagesLoading || direction === 'next' && !hasNextPage || direction === 'previous' && !hasPreviousPage) return;

    try {
      if (direction === 'next') {
        await getMessages(selectedGroupChat.id, nextCursor);
      } else if (direction === 'previous') {
        await getMessages(selectedGroupChat.id, null, previousCursor);
      }
      // setNextCursor(newNextCursor);
      // setHasNextPage(newHasNextPage);
    } catch (error) {
      console.error("Error loading more messages:", error);
    }
  }, [isMessagesLoading, hasNextPage, nextCursor, selectedGroupChat.id, getMessages, hasPreviousPage]);

  useEffect(() => {
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasNextPage && !isMessagesLoading) {
        loadMoreMessages('next');
      }
    });

    const currentLoader = loaderRef.current;
    if (currentLoader) {
      observer.current.observe(currentLoader);
    }

    return () => {
      if (observer.current && currentLoader) observer.current.unobserve(currentLoader);
    };
  }, [loadMoreMessages, isMessagesLoading, hasNextPage]);

  // useEffect(() => {
  //   getMessages(selectedGroupChat.id);

  // }, [selectedGroupChat.id, getMessages]);

  useEffect(() => {
    loadMoreMessages('next');
    loadMoreMessages('previous');
  }, []);

  useEffect(() => {
    subscribeToGroupChat();
  }, [selectedGroupChat.id])

  // useEffect(() => {
  //   if (messageEndRef.current && messages[selectedGroupChat.id]) {
  //     messageEndRef.current.scrollIntoView({ behavior: "smooth" });
  //   }
  // }, [messages[selectedGroupChat.id]]);

  if (isMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-auto">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

//   const numSteps = 20.0;

// const boxElement = document.querySelector("#box");
//   let prevRatio = 0.0;
//   let increasingColor = "rgb(40 40 190 / ratio)";
//   let decreasingColor = "rgb(190 40 40 / ratio)";

//   createObserver();
//   function createObserver() {
//     const options = {
//       root: null,
//       rootMargin: "0px",
//       threshold: buildThresholdList(),
//     };

//     const observer = new IntersectionObserver(handleIntersect, options);
//     observer.observe(boxElement);
//   }
//   function buildThresholdList() {
//     const thresholds = [];
//     const numSteps = 20;

//     for (let i = 1.0; i <= numSteps; i++) {
//       const ratio = i / numSteps;
//       thresholds.push(ratio);
//     }

//     thresholds.push(0);
//     return thresholds;
//   }
//   function handleIntersect(entries, observer) {
//     entries.forEach((entry) => {
//       if (entry.intersectionRatio > prevRatio) {
//         entry.target.style.backgroundColor = increasingColor.replace(
//           "ratio",
//           entry.intersectionRatio,
//         );
//       } else {
//         entry.target.style.backgroundColor = decreasingColor.replace(
//           "ratio",
//           entry.intersectionRatio,
//         );
//       }

//       prevRatio = entry.intersectionRatio;
//     });
//   }

  return (
    <div className="flex-1 flex flex-col overflow-auto">
      <ChatHeader />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {(messages[selectedGroupChat.id] || []).map((message) => (
          <div
            key={message.id}
            className={`chat ${message.user_id === authUser.id ? "chat-end" : "chat-start"}`}
            ref={messageEndRef}
          >
            <div className=" chat-image avatar">
              <div className="size-10 rounded-full border">
                <UserImageProfile user={message.user_id === authUser.id
                      ? authUser
                      : userList.find((user) => user.id === message.user_id)} />
              </div>
            </div>
            <div className="chat-header mb-1">
              <time className="text-xs opacity-50 ml-1">
                {formatMessageTime(message.created_at)}
              </time>
            </div>
            <div className="chat-bubble flex flex-col">
              {message?.image_urls?.map((image_url) => ( 
                <img
                  src={image_url}
                  alt="Attachment"
                  className="sm:max-w-[200px] rounded-md mb-2"
                />
              ))}
              {<p>{message.content}</p>}
            </div>
          </div>
        ))}
      </div>
      {hasNextPage && <div ref={loaderRef} style={{ height: '20px' }} />}

      <MessageInput />
    </div>
  );
};
export default ChatContainer;
