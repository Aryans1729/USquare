// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract IdeaRegistry {
    struct Idea {
        address submitter;
        string title;
        string description;
        uint256 createdAt;
    }

    uint256 public ideaCount;
    mapping(uint256 => Idea) private ideas;

    event IdeaSubmitted(
        uint256 indexed ideaId,
        address indexed submitter,
        string title,
        string description,
        uint256 timestamp
    );

    function submitIdea(string calldata title, string calldata description) external returns (uint256 ideaId) {
        require(bytes(title).length > 0, "Title required");
        require(bytes(description).length > 0, "Description required");

        uint256 newId = ++ideaCount;

        ideas[newId] = Idea({
            submitter: msg.sender,
            title: title,
            description: description,
            createdAt: block.timestamp
        });

        emit IdeaSubmitted(newId, msg.sender, title, description, block.timestamp);

        return newId;
    }

    function getIdea(uint256 id) external view returns (Idea memory) {
        require(id > 0 && id <= ideaCount, "Invalid idea id");
        return ideas[id];
    }
}

